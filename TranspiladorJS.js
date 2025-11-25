// Arquivo: TranspiladorJS.js (Versão Limpa e Refatorada)

class EscritorDeCodigo {
    constructor() {
        this.codigo = '';
        this.nivelIndentacao = 0;
    }
    reset() { this.codigo = ''; this.nivelIndentacao = 0; return this; }
    adicionar(texto) { this.codigo += texto; return this; }
    adicionarLinha(texto) { this.codigo += '  '.repeat(this.nivelIndentacao) + texto + '\n'; return this; }
    addQuebraLinha() { this.codigo += '\n'; return this; }
    indentar() { this.nivelIndentacao++; return this; }
    removerIndentacao() { if (this.nivelIndentacao > 0) { this.nivelIndentacao--; } return this; }
    getResultado() { return this.codigo; }
}

export class TranspiladorJavaScript {
    constructor() {
        this.escritor = new EscritorDeCodigo();
        this.operadores = new Map([
            ['E', '&&'], ['OU', '||'], ['NAO', '!'],
            ['IGUAL', '==='], ['DIFERENTE', '!=='],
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
            console.error("Erro durante a transpilação:", e);
            return null;
        }
    }

    visitar(no) {
        if (!no) return '';
        const nomeMetodo = `visitar${no.tipo}`;
        if (this[nomeMetodo]) {
            return this[nomeMetodo](no);
        } else {
            throw new Error(`Método de visitação não encontrado para o nó tipo: ${no.tipo}`);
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
        this.escritor.addQuebraLinha().adicionarLinha(`function ${no.nome.lexema}() {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha(`}`);
    }

    visitarBloco(no) {
        if (no.declaracoes.length === 0) return;
        for (const declaracao of no.declaracoes) {
            if (declaracao) {
                this.visitar(declaracao);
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
                    this.escritor.adicionarLinha(`let ${variavel.nome.lexema} = Array.from({ length: ${linhas} }, () => new Array(${colunas}));`);
                } else {
                    const tamanho = variavel.dimensoes[0];
                    this.escritor.adicionarLinha(`let ${variavel.nome.lexema} = new Array(${tamanho});`);
                }
            } else {
                this.escritor.adicionarLinha(`let ${variavel.nome.lexema};`);
            }
        }
    }
    
    visitarExpressao(no) {
        const expressaoStr = this.visitar(no.expressao);
        this.escritor.adicionarLinha(`${expressaoStr};`);
    }

    visitarEscreva(no) {
        const args = no.expressoes.map(expr => this.visitar(expr)).join(', ');
        this.escritor.adicionarLinha(`console.log(${args});`);
    }

    visitarLer(no) {
        const nomeVariavel = no.variavel.lexema;
        this.escritor.adicionarLinha(`${nomeVariavel} = prompt("Digite um valor:");`);
    }

    visitarSe(no) {
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`if (${condicao}) {`);
        this.escritor.indentar();
        this.visitar(no.entao);
        this.escritor.removerIndentacao();
        if (no.senao) {
            this.escritor.adicionarLinha(`} else {`);
            this.escritor.indentar();
            this.visitar(no.senao);
            this.escritor.removerIndentacao();
        }
        this.escritor.adicionarLinha(`}`);
    }

    visitarEnquanto(no) {
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`while (${condicao}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha(`}`);
    }

    visitarPara(no) {
        const inicializacao = this.visitar(no.inicializacao);
        const condicao = this.visitar(no.condicao);
        const incremento = this.visitar(no.incremento);
        this.escritor.adicionarLinha(`for (${inicializacao}; ${condicao}; ${incremento}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha(`}`);
    }

    visitarRepita(no) {
        this.escritor.adicionarLinha(`do {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`} while (!(${condicao}));`);
    }

    // --- MÉTODOS DE VISITAÇÃO: EXPRESSÕES ---

    visitarChamadaModulo(no) {
        return `${no.nome.lexema}()`;
    }

    visitarAtribuicao(no) {
        const valor = this.visitar(no.valor);
        return `${no.nome.lexema} = ${valor}`;
    }
    
    visitarAtribuicaoArray(no) {
        const indices = no.indices.map(idx => this.visitar(idx)).join('][');
        const valor = this.visitar(no.valor);
        return `${no.nome.lexema}[${indices}] = ${valor}`;
    }

    visitarBinario(no) {
        const esquerda = this.visitar(no.esquerda);
        const operador = this.operadores.get(no.operador.tipo) || '??';
        const direita = this.visitar(no.direita);
        return `(${esquerda} ${operador} ${direita})`;
    }

    visitarLogico(no) {
        const esquerda = this.visitar(no.esquerda);
        const operador = this.operadores.get(no.operador.tipo) || '??';
        const direita = this.visitar(no.direita);
        return `(${esquerda} ${operador} ${direita})`;
    }

    visitarUnario(no) {
        const operador = this.operadores.get(no.operador.tipo) || '??';
        const direita = this.visitar(no.direita);
        return `${operador}(${direita})`;
    }

    visitarExpParentizada(no) {
        const expressao = this.visitar(no.grupo.expressao);
        return `(${expressao})`;
    }

    visitarVariavel(no) {
        return no.nome.lexema;
    }
    
    visitarVariavelArray(no) {
        const indices = no.indices.map(idx => this.visitar(idx)).join('][');
        return `${no.nome.lexema}[${indices}]`;
    }

    visitarRetorne(no) {
    const valor = no.valor ? this.visitar(no.valor) : '';
    this.escritor.adicionarLinha(`return ${valor};`);
}

    visitarLiteral(no) {
        if (typeof no.valor === 'string') {
            return `"${no.valor}"`;
        }
        return no.valor.toString();
    }
}

