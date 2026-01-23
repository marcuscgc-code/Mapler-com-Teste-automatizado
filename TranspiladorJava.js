class EscritorDeCodigo {
    constructor() { this.codigo = ''; this.nivelIndentacao = 0; }
    reset() { this.codigo = ''; this.nivelIndentacao = 0; return this; }
    adicionar(texto) { this.codigo += texto; return this; }
    adicionarLinha(texto) { this.codigo += '    '.repeat(this.nivelIndentacao) + texto + '\n'; return this; }
    indentar() { this.nivelIndentacao++; return this; }
    removerIndentacao() { if (this.nivelIndentacao > 0) { this.nivelIndentacao--; } return this; }
    getResultado() { return this.codigo; }
}

export class TranspiladorJava {
    constructor() {
        this.escritor = new EscritorDeCodigo();
        this.escopoGlobal = true; // <--- NOVA FLAG DE CONTROLE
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
        this.escopoGlobal = true; 
        if (ast && ast.aceitar) ast.aceitar(this);
        return this.escritor.getResultado();
    }

    visitar(no) {
        if (no && no.aceitar) return no.aceitar(this);
        return "";
    }

    visitarPrograma(no) {
        this.escritor.adicionarLinha("import java.util.Scanner;");
        this.escritor.adicionarLinha("");
        this.escritor.adicionarLinha("public class Programa {");
        this.escritor.indentar();
        
        // Globais
        this.escopoGlobal = true;
        for (const v of no.variaveis) this.visitar(v);
        this.escritor.adicionarLinha("");

        // Módulos
        for (const m of no.modulos) {
            this.visitar(m);
            this.escritor.adicionarLinha("");
        }

        // Main
        this.escopoGlobal = false; // Main é um método, variaveis internas são locais
        this.escritor.adicionarLinha("public static void main(String[] args) {");
        this.escritor.indentar();
        this.escritor.adicionarLinha("Scanner entrada = new Scanner(System.in);");
        
        for (const stmt of no.corpo) {
            // CORREÇÃO: Se for expressão solta (atribuição), escreve a linha
            const res = this.visitar(stmt);
            if (typeof res === 'string' && res.trim().length > 0) {
                this.escritor.adicionarLinha(res + ";");
            }
        }
        
        this.escritor.adicionarLinha("entrada.close();");
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");

        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");
    }

    visitarVarDeclaracoes(no) {
        for (const v of no.variaveis) {
            if (v.tipoDado.tipo === 'TIPO_MODULO') continue;
            
            const tipoJava = this.mapearTipo(v.tipoDado.tipo);
            
            // CORREÇÃO: Só usa public static se estiver no escopo global
            const modificador = this.escopoGlobal ? "public static " : "";
            
            let decl = `${modificador}${tipoJava} ${v.nome.lexema}`;
            
            if (v.dimensoes.length > 0) {
                const tamanho = v.dimensoes[0];
                if (v.dimensoes.length > 1) {
                    decl = `${modificador}${tipoJava}[][] ${v.nome.lexema} = new ${tipoJava}[${tamanho}][${v.dimensoes[1]}]`;
                } else {
                    decl = `${modificador}${tipoJava}[] ${v.nome.lexema} = new ${tipoJava}[${tamanho}]`;
                }
            }
            
            this.escritor.adicionarLinha(`${decl};`);
        }
    }

    visitarModulo(no) {
        const params = no.parametros.map(p => `${this.mapearTipo(p.tipo.tipo)} ${p.nome.lexema}`).join(", ");
        this.escritor.adicionarLinha(`public static int ${no.nome.lexema}(${params}) {`);
        this.escritor.indentar();
        
        // Muda para escopo local
        const anterior = this.escopoGlobal;
        this.escopoGlobal = false;
        
        this.visitar(no.corpo); // Visita o bloco
        
        this.escopoGlobal = anterior; // Restaura
        
        this.escritor.adicionarLinha("return 0;"); 
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha("}");
    }

    visitarBloco(no) {
        for (const decl of no.declaracoes) {
            const res = this.visitar(decl);
            // CORREÇÃO CRÍTICA: Se retornar string (atribuição/chamada), imprime com ponto e virgula
            if (typeof res === 'string' && res.trim().length > 0) {
                this.escritor.adicionarLinha(res + ";");
            }
        }
    }

    // ... (O resto dos métodos permanece igual: visitarEscreva, visitarLer, mapearTipo, etc.) ...
    // Copie os métodos visitarEscreva, visitarSe, visitarEnquanto, etc. do código anterior
    
    visitarEscreva(no) {
        const args = no.expressoes.map(e => this.visitar(e)).join(" + ");
        this.escritor.adicionarLinha(`System.out.println(${args});`);
    }

    visitarLer(no) {
        const variavel = no.variavel.nome.lexema;
        this.escritor.adicionarLinha(`// Ler (assumindo inteiro)`);
        this.escritor.adicionarLinha(`${variavel} = entrada.nextInt();`);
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
        // Retorna string pois pode ser usada como expressão ou statement
        // Quem chamar (visitarBloco) adiciona o ;
        return `${no.identificador.lexema}()`;
    }

    mapearTipo(tipoMapler) {
        switch (tipoMapler) {
            case 'TIPO_INTEIRO': return 'int';
            case 'TIPO_REAL': return 'double';
            case 'TIPO_CADEIA': return 'String';
            case 'TIPO_LOGICO': return 'boolean';
            default: return 'int';
        }
    }

    visitarAtribuicao(no) { return `${no.nome.lexema} = ${this.visitar(no.valor)}`; }
    visitarBinario(no) { return `(${this.visitar(no.esquerda)} ${this.operadores.get(no.operador.tipo)} ${this.visitar(no.direita)})`; }
    visitarLiteral(no) {
        if (typeof no.valor === 'string') return `"${no.valor}"`;
        if (typeof no.valor === 'boolean') return no.valor ? 'true' : 'false';
        return no.valor;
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