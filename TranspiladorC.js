// Arquivo: TranspiladorC.js (VERSÃO FINAL E CORRIGIDA)

class EscritorDeCodigo {
    constructor() { this.codigo = ''; this.nivelIndentacao = 0; }
    reset() { this.codigo = ''; this.nivelIndentacao = 0; return this; }
    adicionar(texto) { this.codigo += texto; return this; }
    adicionarLinha(texto) { this.codigo += '    '.repeat(this.nivelIndentacao) + texto + '\n'; return this; }
    addQuebraLinha(n = 1) { this.codigo += '\n'.repeat(n); return this; }
    indentar() { this.nivelIndentacao++; return this; }
    removerIndentacao() { if (this.nivelIndentacao > 0) { this.nivelIndentacao--; } return this; }
    getResultado() { return this.codigo; }
}

export class TranspiladorC {
    constructor() {
        this.escritor = new EscritorDeCodigo();
        this.operadores = new Map([
            ['E', '&&'], ['OU', '||'], ['NAO', '!'],
            ['IGUAL', '=='], ['DIFERENTE', '!='],
            ['MAIOR_QUE', '>'], ['MAIOR_IGUAL', '>='],
            ['MENOR_QUE', '<'], ['MENOR_IGUAL', '<='],
            ['MAIS', '+'], ['MENOS', '-'],
            ['ASTERISCO', '*'], ['BARRA', '/'], ['RESTO', '%']
        ]);
        this.tiposVariaveis = new Map();
    }

    // --- MÉTODOS AUXILIARES ---

    tipoVariavel(tipoToken) {
        switch (tipoToken) {
            case 'TIPO_INTEIRO': return 'int';
            case 'TIPO_REAL': return 'double';
            case 'TIPO_CADEIA': return 'char';
            case 'TIPO_CARACTERE': return 'char';
            case 'TIPO_LOGICO': return 'bool';
            default: return 'void';
        }
    }

    getEspecificadorTipo(tipoToken) {
        switch (tipoToken) {
            case 'TIPO_INTEIRO': return '%d';
            case 'TIPO_REAL': return '%lf';
            case 'TIPO_CADEIA': return '%s';
            case 'TIPO_CARACTERE': return '%c';
            case 'TIPO_LOGICO': return '%d';
            default: return '';
        }
    }

    // --- LÓGICA PRINCIPAL ---

    transpilar(ast) {
        this.escritor.reset();
        this.tiposVariaveis.clear();
        try {
            this.visitar(ast);
            return this.escritor.getResultado();
        } catch (e) {
            console.error("Erro durante a transpilação para C:", e);
            throw e;
        }
    }

    visitar(no) {
        if (!no) return '';
        const nomeMetodo = `visitar${no.tipo}`;
        if (this[nomeMetodo]) {
            return this[nomeMetodo](no);
        } else {
            throw new Error(`Método de visitação C não encontrado para o nó tipo: ${no.tipo}`);
        }
    }

    // --- MÉTODOS DE VISITAÇÃO (VERSÃO C) ---

    visitarPrograma(no) {
        this.escritor.adicionarLinha('#include <stdio.h>')
                     .adicionarLinha('#include <stdbool.h>')
                     .adicionarLinha('#include <string.h>')
                     .addQuebraLinha();

        // Passa 1: Coleta todos os tipos de variáveis declaradas
        no.corpo.declaracoes.forEach(dec => {
            if (dec.tipo === 'VarDeclaracoes') {
                dec.variaveis.forEach(v => {
                    this.tiposVariaveis.set(v.nome.lexema, v.tipoDado.tipo);
                });
            }
        });

        // Passa 2: Escreve protótipos de módulos (funções)
        for (const modulo of no.modulos) {
            this.escritor.adicionarLinha(`void ${modulo.nome.lexema}();`);
        }
        this.escritor.addQuebraLinha();

        // Passa 3: Escreve a função main
        this.escritor.adicionarLinha('int main() {').indentar();
        no.corpo.declaracoes.forEach(dec => {
            // Escreve apenas as declarações de variáveis dentro do main
            if (dec.tipo === 'VarDeclaracoes') this.visitar(dec);
        });
        this.escritor.addQuebraLinha();
        no.corpo.declaracoes.forEach(dec => {
            // Escreve apenas o código de execução (não-declarações)
            if (dec.tipo !== 'VarDeclaracoes') this.visitar(dec);
        });
        this.escritor.addQuebraLinha().adicionarLinha('return 0;');
        this.escritor.removerIndentacao().adicionarLinha('}').addQuebraLinha();

        // Passa 4: Escreve as definições completas dos módulos
        for (const modulo of no.modulos) {
            this.visitar(modulo);
        }
    }

    visitarBloco(no) {
        for (const declaracao of no.declaracoes) {
            if (declaracao) this.visitar(declaracao);
        }
    }

    visitarVarDeclaracoes(no) {
        // Lógica para agrupar declarações do mesmo tipo, ex: int a, b;
        const variaveisPorTipo = new Map();
        for (const variavel of no.variaveis) {
            if (variavel.tipoDado.tipo === 'TIPO_MODULO') continue;
            const tipoC = this.tipoVariavel(variavel.tipoDado.tipo);
            if (!variaveisPorTipo.has(tipoC)) {
                variaveisPorTipo.set(tipoC, []);
            }
            let nome = variavel.nome.lexema;
            if (variavel.tipoDado.tipo === 'TIPO_CADEIA') nome += '[100]';
            else if (variavel.dimensoes.length > 0) nome += `[${variavel.dimensoes.join('][')}]`;
            variaveisPorTipo.get(tipoC).push(nome);
        }

        for (const [tipo, nomes] of variaveisPorTipo.entries()) {
            this.escritor.adicionarLinha(`${tipo} ${nomes.join(', ')};`);
        }
    }

    visitarExpressao(no) {
        const expressaoStr = this.visitar(no.expressao);
        this.escritor.adicionarLinha(`${expressaoStr};`);
    }

    visitarEscreva(no) {
        let formato = '';
        const args = [];
        no.expressoes.forEach(expr => {
            if (expr.tipo === 'Literal') {
                // Para literais de texto, escapamos o % para que o printf o imprima literalmente
                formato += typeof expr.valor === 'string' ? expr.valor.replace(/%/g, '%%') : expr.valor.toString();
            } else {
                let tipo;
                if (expr.tipo === 'Variavel') {
                    tipo = this.tiposVariaveis.get(expr.nome.lexema);
                } else { // Para expressões binárias, etc., assumimos double para ser seguro
                    tipo = 'TIPO_REAL'; 
                }
                formato += this.getEspecificadorTipo(tipo);
                args.push(this.visitar(expr));
            }
        });
        
        let argumentosFinais = `"${formato}"`;
        if (args.length > 0) {
            argumentosFinais += `, ${args.join(', ')}`;
        }
        this.escritor.adicionarLinha(`printf(${argumentosFinais});`);
    }

    visitarModulo(no) {
        this.escritor.addQuebraLinha().adicionarLinha(`void ${no.nome.lexema}() {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao().adicionarLinha(`}`);
    }

    visitarAtribuicao(expr) {
        const nomeVariavel = expr.nome.lexema;
        const tipo = this.tiposVariaveis.get(nomeVariavel);
        const valor = this.visitar(expr.valor);
        if (tipo === 'TIPO_CADEIA') {
            return `strcpy(${nomeVariavel}, ${valor})`;
        }
        return `${nomeVariavel} = ${valor}`;
    }
    
    visitarRetorne(no) {
    const valor = no.valor ? this.visitar(no.valor) : '';
    this.escritor.adicionarLinha(`return ${valor};`);
}
    // --- O restante dos métodos são copiados do TranspiladorJS e funcionam para C ---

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
    visitarChamadaModulo(no) { return `${no.nome.lexema}();`; }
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
    visitarLogico(no) { return this.visitarBinario(no); }
    visitarUnario(no) {
        const operador = this.operadores.get(no.operador.tipo) || '??';
        const direita = this.visitar(no.direita);
        return `${operador}(${direita})`;
    }
    visitarExpParentizada(no) { return `(${this.visitar(no.grupo.expressao)})`; }
    visitarVariavel(no) { return no.nome.lexema; }
    visitarVariavelArray(no) {
        const indices = no.indices.map(idx => this.visitar(idx)).join('][');
        return `${no.nome.lexema}[${indices}]`;
    }
    visitarLiteral(no) {
        if (typeof no.valor === 'string') return `"${no.valor}"`;
        return no.valor.toString();
    }
}