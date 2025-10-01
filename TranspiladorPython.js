// Arquivo: TranspiladorPython.js

class EscritorDeCodigo {
    constructor() {
        this.codigo = '';
        this.nivelIndentacao = 0;
    }
    adicionar(texto) { this.codigo += texto; return this; }
    adicionarLinha(texto) { this.codigo += '    '.repeat(this.nivelIndentacao) + texto + '\n'; return this; }
    indentar() { this.nivelIndentacao++; return this; }
    removerIndentacao() { if (this.nivelIndentacao > 0) { this.nivelIndentacao--; } return this; }
    getResultado() { return this.codigo; }
}

export class TranspiladorPython {
    constructor() {
        this.escritor = new EscritorDeCodigo();
        this.operadores = new Map([
            ['E', 'and'], ['OU', 'or'], ['NAO', 'not '], // Note o espaço em 'not '
            ['IGUAL', '=='], ['DIFERENTE', '!='],
            ['MAIOR_QUE', '>'], ['MAIOR_IGUAL', '>='],
            ['MENOR_QUE', '<'], ['MENOR_IGUAL', '<='],
            ['MAIS', '+'], ['MENOS', '-'],
            ['ASTERISCO', '*'], ['BARRA', '/'], ['RESTO', '%']
        ]);
        this.tiposVariaveis = new Map(); // Para ajudar o comando 'ler'
    }

    transpilar(ast) {
        try {
            this.visitar(ast);
            return this.escritor.getResultado();
        } catch (e) {
            console.error("Erro durante a transpilação para Python:", e);
            throw e;
        }
    }

    visitar(no) {
        if (!no) return '';
        const nomeMetodo = `visitar${no.tipo}`;
        if (this[nomeMetodo]) {
            return this[nomeMetodo](no);
        } else {
            throw new Error(`Método de visitação Python não encontrado para o nó tipo: ${no.tipo}`);
        }
    }

    // --- MÉTODOS DE VISITAÇÃO (VERSÃO PYTHON) ---

    visitarModulo(no) { this.visitar(no.corpo); }
    visitarBloco(no) {
        if (no.declaracoes.length === 0) {
            this.escritor.adicionarLinha('pass'); // Blocos vazios em Python precisam de 'pass'
        }
        for (const declaracao of no.declaracoes) {
            if(declaracao) { this.visitar(declaracao); }
        }
    }

  // Em TranspiladorPython.js

  visitarVarDeclaracoes(no) {
    for (const variavel of no.variaveis) {
        this.tiposVariaveis.set(variavel.nome.lexema, variavel.tipoDado.tipo);
        if (variavel.dimensoes && variavel.dimensoes.length > 0) {
            // Se tiver mais de uma dimensão, é uma matriz
            if (variavel.dimensoes.length > 1) {
                const linhas = variavel.dimensoes[0];
                const colunas = variavel.dimensoes[1];
                this.escritor.adicionarLinha(`${variavel.nome.lexema} = [[None for _ in range(${colunas})] for _ in range(${linhas})]`);
            } else {
                // Senão, é um vetor simples
                const tamanho = variavel.dimensoes[0];
                this.escritor.adicionarLinha(`${variavel.nome.lexema} = [None] * ${tamanho}`);
            }
        } else {
            this.escritor.adicionarLinha(`${variavel.nome.lexema} = None`);
        }
    }
}

    visitarExpressao(no) {
        const expressaoStr = this.visitar(no.expressao);
        this.escritor.adicionarLinha(`${expressaoStr}`);
    }

    visitarEscreva(no) {
        const args = no.expressoes.map(expr => this.visitar(expr)).join(', ');
        this.escritor.adicionarLinha(`print(${args})`);
    }

    visitarSe(no) {
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`if ${condicao}:`);
        this.escritor.indentar();
        this.visitar(no.entao);
        this.escritor.removerIndentacao();

        if (no.senao) {
            this.escritor.adicionarLinha(`else:`);
            this.escritor.indentar();
            this.visitar(no.senao);
            this.escritor.removerIndentacao();
        }
    }

    visitarLer(no) {
        const nomeVariavel = no.variavel.lexema;
        const tipo = this.tiposVariaveis.get(nomeVariavel);
        let conversao = 'input()';
        if (tipo === 'TIPO_INTEIRO') {
            conversao = 'int(input())';
        } else if (tipo === 'TIPO_REAL') {
            conversao = 'float(input())';
        }
        this.escritor.adicionarLinha(`${nomeVariavel} = ${conversao}`);
    }

    visitarEnquanto(no) {
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`while ${condicao}:`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
    }

    visitarPara(no) {
        // O ConversorPython.java transforma 'para' em 'while', uma ótima estratégia. Vamos replicar.
        const inicializacao = this.visitar(no.inicializacao);
        const condicao = this.visitar(no.condicao);
        const incremento = this.visitar(no.incremento);
        
        this.escritor.adicionarLinha(inicializacao); // i = 0
        this.escritor.adicionarLinha(`while ${condicao}:`); // while (i <= 10):
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.adicionarLinha(incremento); // i = i + 1
        this.escritor.removerIndentacao();
    }

    visitarRepita(no) {
        // Python não tem 'do-while', então usamos a mesma tática do ConversorPython.java.
        this.escritor.adicionarLinha(`while True:`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`if ${condicao}:`);
        this.escritor.indentar().adicionarLinha('break').removerIndentacao();
        this.escritor.removerIndentacao();
    }

    // --- MÉTODOS DE VISITAÇÃO PARA EXPRESSÕES (retornam strings) ---

    visitarAtribuicao(no) { return `${no.nome.lexema} = ${this.visitar(no.valor)}`; }
    visitarAtribuicaoArray(no) {
        const indices = no.indices.map(idx => this.visitar(idx)).join('][');
        return `${no.nome.lexema}[${indices}] = ${this.visitar(no.valor)}`;
    }
    visitarBinario(no) {
        const esq = this.visitar(no.esquerda);
        const op = this.operadores.get(no.operador.tipo) || '??';
        const dir = this.visitar(no.direita);
        return `(${esq} ${op} ${dir})`;
    }
    visitarLogico(no) { return this.visitarBinario(no); } // A lógica é a mesma
    visitarUnario(no) {
        const op = this.operadores.get(no.operador.tipo) || '??';
        return `${op}(${this.visitar(no.direita)})`;
    }
    visitarExpParentizada(no) { return `(${this.visitar(no.grupo.expressao)})`; }
    visitarVariavel(no) { return no.nome.lexema; }
    visitarVariavelArray(no) {
        const indices = no.indices.map(idx => this.visitar(idx)).join('][');
        return `${no.nome.lexema}[${indices}]`;
    }
    visitarLiteral(no) {
        if (typeof no.valor === 'string') return `"${no.valor}"`;
        if (typeof no.valor === 'boolean') return no.valor ? 'True' : 'False';
        return no.valor.toString();
    }
// Em TranspiladorPython.js, dentro da classe

visitarChamadaModulo(no) {
    // Uma chamada de módulo em Portugol ('somar;') também vira uma
    // chamada de função em Python ('somar()').
    return `${no.nome.lexema}();`;
}
    //teste de modulo
    // Adicione este método ao TranspiladorJS.js e ao TranspiladorPython.js

    visitarPrograma(no) {
        // Visita primeiro o corpo principal
        this.visitar(no.corpo);
        // Depois, visita e traduz cada módulo encontrado
        for (const modulo of no.modulos) {
            this.visitar(modulo);
        }
    }
}