// Arquivo: TranspiladorJS.js (Versão Final Visitor)

class EscritorDeCodigo {
    constructor() { this.codigo = ''; this.nivelIndentacao = 0; }
    reset() { this.codigo = ''; this.nivelIndentacao = 0; return this; }
    adicionar(texto) { this.codigo += texto; return this; }
    adicionarLinha(texto) { this.codigo += '  '.repeat(this.nivelIndentacao) + texto + '\n'; return this; }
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
    }

    transpilar(ast) {
        this.escritor.reset();
        try {
            if (ast && ast.aceitar) ast.aceitar(this);
            return this.escritor.getResultado();
        } catch (e) {
            console.error("Erro na transpilação JS:", e);
            return "// Erro na transpilação";
        }
    }

    visitar(no) {
        if (no && no.aceitar) return no.aceitar(this);
        return "";
    }

    // --- ESTRUTURA ---

    visitarPrograma(no) {
        this.escritor.adicionarLinha("// Mapler -> JavaScript");
        
        // 1. Variáveis Globais
        for (const v of no.variaveis) this.visitar(v);
        this.escritor.adicionarLinha("");

        // 2. Funções (Módulos)
        for (const m of no.modulos) this.visitar(m);
        this.escritor.adicionarLinha("");

        // 3. Main (Auto-executável para suportar async)
        this.escritor.adicionarLinha("(async () => {");
        this.escritor.indentar();
        this.escritor.adicionarLinha("// Inicio do Programa");
        for (const stmt of no.corpo) {
            const res = this.visitar(stmt);
            if (typeof res === 'string' && res.trim().length > 0) {
                this.escritor.adicionarLinha(res + ";");
            }
        }
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("})();");
    }

    visitarVarDeclaracoes(no) {
        for (const v of no.variaveis) {
            if (v.tipoDado.tipo === 'TIPO_MODULO') continue;
            
            let init = "";
            if (v.dimensoes.length > 0) {
                // Inicialização de vetores
                if (v.dimensoes.length > 1) {
                    init = ` = Array.from({length: ${v.dimensoes[0]}}, () => new Array(${v.dimensoes[1]}))`;
                } else {
                    init = ` = new Array(${v.dimensoes[0]})`;
                }
            }
            this.escritor.adicionarLinha(`let ${v.nome.lexema}${init};`);
        }
    }

    visitarModulo(no) {
        const params = no.parametros.map(p => p.nome.lexema).join(", ");
        this.escritor.adicionarLinha(`async function ${no.nome.lexema}(${params}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo); // Visita o Bloco
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");
    }

    visitarBloco(no) {
        for (const decl of no.declaracoes) {
            const res = this.visitar(decl);
            // CORREÇÃO: Captura expressões soltas (atribuições/chamadas) e adiciona ;
            if (typeof res === 'string' && res.trim().length > 0) {
                this.escritor.adicionarLinha(res + ";");
            }
        }
    }

    // --- COMANDOS ---

    visitarEscreva(no) {
        const args = no.expressoes.map(e => this.visitar(e)).join(", ");
        this.escritor.adicionarLinha(`console.log(${args});`);
    }

    visitarLer(no) {
        // Prompt simples para web
        const variavel = no.variavel.nome.lexema;
        this.escritor.adicionarLinha(`${variavel} = prompt("Digite valor para ${variavel}:");`);
        // Tenta converter numero
        this.escritor.adicionarLinha(`if(!isNaN(${variavel})) ${variavel} = Number(${variavel});`);
    }

    visitarSe(no) {
        this.escritor.adicionarLinha(`if (${this.visitar(no.condicao)}) {`);
        this.escritor.indentar();
        this.visitar(no.entaoBloco);
        this.escritor.removerIndentacao();
        if (no.senaoBloco) {
            this.escritor.adicionarLinha("} else {");
            this.escritor.indentar();
            this.visitar(no.senaoBloco);
            this.escritor.removerIndentacao();
        }
        this.escritor.adicionarLinha("}");
    }

    visitarEnquanto(no) {
        this.escritor.adicionarLinha(`while (${this.visitar(no.condicao)}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");
    }

    visitarPara(no) {
        // Converte para for loop padrão JS
        // Para JS, a inicialização e incremento são expressões, não declarações no Mapler AST atual
        // Mas o nó Para tem: inicializacao (Atribuicao), condicao (Binario), incremento (Atribuicao)
        const init = this.visitar(no.inicializacao); // i = 0
        const cond = this.visitar(no.condicao);      // i <= 10
        const inc = this.visitar(no.incremento);     // i = i + 1
        
        // Remove os ponto-virgula que o 'visitarAtribuicao' nao gera, mas o for precisa
        this.escritor.adicionarLinha(`for (${init}; ${cond}; ${inc}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");
    }
    
    visitarRepita(no) {
        this.escritor.adicionarLinha("do {");
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha(`} while (!(${this.visitar(no.condicao)}));`);
    }

    visitarRetorne(no) {
        const val = no.valor ? this.visitar(no.valor) : "";
        this.escritor.adicionarLinha(`return ${val};`);
    }

    visitarChamadaModulo(no) {
        // Remova o this.escritor.adicionarLinha...
        return `await ${no.identificador.lexema}()`; // Retorne apenas o texto
    }
    // --- EXPRESSÕES ---

    visitarAtribuicao(no) { return `${no.nome.lexema} = ${this.visitar(no.valor)}`; }
    
    visitarBinario(no) {
        return `(${this.visitar(no.esquerda)} ${this.operadores.get(no.operador.tipo)} ${this.visitar(no.direita)})`;
    }

    visitarLiteral(no) {
        if (typeof no.valor === 'string') return `"${no.valor}"`;
        return no.valor;
    }

    visitarVariavel(no) { return no.nome.lexema; }

    visitarChamada(no) {
        const args = no.argumentos.map(a => this.visitar(a)).join(", ");
        return `await ${no.callee.nome.lexema}(${args})`;
    }
    
    visitarLogico(no) { return this.visitarBinario(no); }
    visitarUnario(no) { return `${this.operadores.get(no.operador.tipo)}(${this.visitar(no.direita)})`; }
    visitarExpParentizada(no) { return `(${this.visitar(no.grupo.expressao)})`; }
    
    visitarVariavelArray(no) {
        const idx = no.indices.map(i => `[${this.visitar(i)}]`).join("");
        return `${no.nome.lexema}${idx}`;
    }
    visitarAtribuicaoArray(no) {
        const idx = no.indices.map(i => `[${this.visitar(i)}]`).join("");
        return `${no.nome.lexema}${idx} = ${this.visitar(no.valor)}`;
    }
}