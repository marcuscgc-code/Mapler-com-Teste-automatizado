// Arquivo: TranspiladorPython.js (Versão Limpa e Corrigida)

class EscritorDeCodigo {
    constructor() {
        this.codigo = '';
        this.nivelIndentacao = 0;
    }
    reset() { this.codigo = ''; this.nivelIndentacao = 0; return this; }
    adicionar(texto) { this.codigo += texto; return this; }
    // CORRIGIDO: Usando 4 espaços para o padrão Python
    adicionarLinha(texto) { this.codigo += '    '.repeat(this.nivelIndentacao) + texto + '\n'; return this; }
    addQuebraLinha() { this.codigo += '\n'; return this; }
    indentar() { this.nivelIndentacao++; return this; }
    removerIndentacao() { if (this.nivelIndentacao > 0) { this.nivelIndentacao--; } return this; }
    getResultado() { return this.codigo; }
}

export class TranspiladorPython {
    constructor() {
        this.escritor = new EscritorDeCodigo();
        this.operadores = new Map([
            ['E', 'and'], ['OU', 'or'], ['NAO', 'not '],
            ['IGUAL', '=='], ['DIFERENTE', '!='],
            ['MAIOR_QUE', '>'], ['MAIOR_IGUAL', '>='],
            ['MENOR_QUE', '<'], ['MENOR_IGUAL', '<='],
            ['MAIS', '+'], ['MENOS', '-'],
            ['ASTERISCO', '*'], ['BARRA', '/'], ['RESTO', '%']
        ]);
        this.tiposVariaveis = new Map();
    }

    transpilar(ast) {
        this.escritor.reset();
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

    // --- MÉTODOS DE VISITAÇÃO: ESTRUTURA DO PROGRAMA ---

    visitarPrograma(no) {
        this.visitar(no.corpo);
        for (const modulo of no.modulos) {
            this.visitar(modulo);
        }
    }

    visitarModulo(no) {
        // CORRIGIDO: Gera a sintaxe 'def nome():' do Python
        this.escritor.addQuebraLinha().adicionarLinha(`def ${no.nome.lexema}():`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
    }

    visitarBloco(no) {
        if (no.declaracoes.length === 0) {
            this.escritor.adicionarLinha('pass');
        } else {
            for (const declaracao of no.declaracoes) {
                if (declaracao) { this.visitar(declaracao); }
            }
        }
    }

    // --- MÉTODOS DE VISITAÇÃO: DECLARAÇÕES ---

    visitarVarDeclaracoes(no) {
        for (const variavel of no.variaveis) {
            this.tiposVariaveis.set(variavel.nome.lexema, variavel.tipoDado.tipo);
            if (variavel.dimensoes && variavel.dimensoes.length > 0) {
                if (variavel.dimensoes.length > 1) {
                    const linhas = variavel.dimensoes[0];
                    const colunas = variavel.dimensoes[1];
                    this.escritor.adicionarLinha(`${variavel.nome.lexema} = [[None for _ in range(${colunas})] for _ in range(${linhas})]`);
                } else {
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

    visitarLer(no) {
        const nomeVariavel = no.variavel.lexema;
        const tipo = this.tiposVariaveis.get(nomeVariavel);
        let conversao = 'input()';
        if (tipo === 'TIPO_INTEIRO') conversao = 'int(input())';
        else if (tipo === 'TIPO_REAL') conversao = 'float(input())';
        this.escritor.adicionarLinha(`${nomeVariavel} = ${conversao}`);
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

    visitarEnquanto(no) {
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`while ${condicao}:`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
    }

    visitarPara(no) {
        const inicializacao = this.visitar(no.inicializacao);
        const condicao = this.visitar(no.condicao);
        const incremento = this.visitar(no.incremento);
        this.escritor.adicionarLinha(inicializacao);
        this.escritor.adicionarLinha(`while ${condicao}:`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.adicionarLinha(incremento);
        this.escritor.removerIndentacao();
    }

    visitarRepita(no) {
        this.escritor.adicionarLinha(`while True:`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`if ${condicao}:`);
        this.escritor.indentar().adicionarLinha('break').removerIndentacao();
        this.escritor.removerIndentacao();
    }

    // --- MÉTODOS DE VISITAÇÃO: EXPRESSÕES ---

    visitarChamadaModulo(no) {
        return `${no.nome.lexema}()`;
    }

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

    visitarLogico(no) { return this.visitarBinario(no); }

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
    
    visitarRetorne(no) {
    const valor = no.valor ? this.visitar(no.valor) : '';
    this.escritor.adicionarLinha(`return ${valor}`);
}
    visitarLiteral(no) {
        if (typeof no.valor === 'string') return `"${no.valor}"`;
        if (typeof no.valor === 'boolean') return no.valor ? 'True' : 'False';
        return no.valor.toString();
    }
}