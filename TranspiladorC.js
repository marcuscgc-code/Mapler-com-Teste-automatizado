// Arquivo: TranspiladorC.js (Versão Final Visitor)

class EscritorDeCodigo {
    constructor() { this.codigo = ''; this.nivelIndentacao = 0; }
    reset() { this.codigo = ''; this.nivelIndentacao = 0; return this; }
    adicionar(texto) { this.codigo += texto; return this; }
    adicionarLinha(texto) { this.codigo += '    '.repeat(this.nivelIndentacao) + texto + '\n'; return this; }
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
    }

    transpilar(ast) {
        this.escritor.reset();
        if (ast && ast.aceitar) ast.aceitar(this);
        return this.escritor.getResultado();
    }

    visitar(no) {
        if (no && no.aceitar) return no.aceitar(this);
        return "";
    }

    visitarPrograma(no) {
        this.escritor.adicionarLinha("#include <stdio.h>");
        this.escritor.adicionarLinha("#include <stdlib.h>");
        this.escritor.adicionarLinha("#include <stdbool.h>");
        this.escritor.adicionarLinha("#include <string.h>");
        this.escritor.adicionarLinha("");
        
        // Globais
        for (const v of no.variaveis) this.visitar(v);
        this.escritor.adicionarLinha("");

        // Módulos
        for (const m of no.modulos) {
            this.visitar(m);
            this.escritor.adicionarLinha("");
        }

        this.escritor.adicionarLinha("int main() {");
        this.escritor.indentar();

        for (const stmt of no.corpo){
const res = this.visitar(stmt);
            if (typeof res === 'string' && res.trim().length > 0) {
                this.escritor.adicionarLinha(res + ";");
            }
        } 
        this.escritor.adicionarLinha("return 0;");
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");
    }

    visitarVarDeclaracoes(no) {
        for (const v of no.variaveis) {
            if (v.tipoDado.tipo === 'TIPO_MODULO') continue;
            let tipo = 'int'; 
            if (v.tipoDado.tipo === 'TIPO_REAL') tipo = 'double';
            if (v.tipoDado.tipo === 'TIPO_CADEIA') tipo = 'char';
            
            let decl = "";
            if (tipo === 'char') {
                decl = `char ${v.nome.lexema}[100] = ""`;
            } else {
                decl = `${tipo} ${v.nome.lexema}`;
                if (v.dimensoes.length > 0) decl += `[${v.dimensoes[0]}] = {0}`;
                else decl += ` = 0`;
            }
            this.escritor.adicionarLinha(`${decl};`);
        }
    }

    visitarModulo(no) {
        const params = no.parametros.map(p => `int ${p.nome.lexema}`).join(", ");
        this.escritor.adicionarLinha(`int ${no.nome.lexema}(${params}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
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

    visitarEscreva(no) {
        for (const e of no.expressoes) {
            const val = this.visitar(e);
            if (val.startsWith('"')) this.escritor.adicionarLinha(`printf("%s", ${val});`);
            else this.escritor.adicionarLinha(`printf("%g", (double)${val});`);
        }
        this.escritor.adicionarLinha(`printf("\\n");`);
    }

    visitarLer(no) {
        this.escritor.adicionarLinha(`scanf("%d", &${no.variavel.nome.lexema});`);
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
            this.escritor.adicionarLinha("}");
        } else {
            this.escritor.adicionarLinha("}");
        }
    }

    visitarEnquanto(no) {
        this.escritor.adicionarLinha(`while (${this.visitar(no.condicao)}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");
    }

    visitarPara(no) {
        const init = this.visitar(no.inicializacao);
        const cond = this.visitar(no.condicao);
        const inc = this.visitar(no.incremento);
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
        const val = no.valor ? this.visitar(no.valor) : "0";
        this.escritor.adicionarLinha(`return ${val};`);
    }

    visitarChamadaModulo(no) {
        // Remova o this.escritor.adicionarLinha...
        return `${no.identificador.lexema}()`; // Retorne apenas o texto
    }

    // Expressões
    visitarAtribuicao(no) { return `${no.nome.lexema} = ${this.visitar(no.valor)}`; }
    visitarBinario(no) { return `(${this.visitar(no.esquerda)} ${this.operadores.get(no.operador.tipo)} ${this.visitar(no.direita)})`; }
    visitarLiteral(no) { 
        if (typeof no.valor === 'boolean') return no.valor ? 1 : 0;
        return typeof no.valor === 'string' ? `"${no.valor}"` : no.valor; 
    }
    visitarVariavel(no) { return no.nome.lexema; }
    visitarChamada(no) {
        const args = no.argumentos.map(a => this.visitar(a)).join(", ");
        return `${no.callee.nome.lexema}(${args})`;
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