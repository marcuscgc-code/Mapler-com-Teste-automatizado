// Arquivo: TranspiladorJS.js

// Esta classe auxiliar é como o "Escritor.java", ajuda a montar o texto final.
class EscritorDeCodigo {
    constructor() {
        this.codigo = '';
        this.nivelIndentacao = 0;
    }
    adicionar(texto) {
        this.codigo += texto;
    }
    adicionarLinha(texto) {
        this.codigo += ' '.repeat(this.nivelIndentacao * 2) + texto + '\n';
    }
    indentar() {
        this.nivelIndentacao++;
    }
    removerIndentacao() {
        this.nivelIndentacao--;
    }
    getResultado() {
        return this.codigo;
    }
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
        try {
            this.visitar(ast);
            return this.escritor.getResultado();
        } catch (e) {
            console.error("Erro durante a transpilação:", e);
            return null;
        }
    }

    // O método 'visitar' principal, que delega para o método específico do nó.
    visitar(no) {
        if (!no) return '';
        // O nome do método é construído dinamicamente: visitar + tipo do nó
        // Ex: para um nó com tipo 'Se', ele chama 'this.visitarSe(no)'
        const nomeMetodo = `visitar${no.tipo}`;
        if (this[nomeMetodo]) {
            return this[nomeMetodo](no);
        } else {
            throw new Error(`Método de visitação não encontrado para o nó tipo: ${no.tipo}`);
        }
    }

    // --- MÉTODOS DE VISITAÇÃO (Um para cada tipo de nó da AST) ---
    // A implementação desses métodos é a "mágica" da transpilação.

    // Exemplo para Decl.Modulo (similar ao visitProgramaDeclaracao)
    visitarModulo(no) {
        this.visitar(no.corpo);
    }
    
    // Exemplo para Decl.Bloco
    visitarBloco(no) {
        for (const declaracao of no.declaracoes) {
            this.visitar(declaracao);
        }
    }
    // Adicione este método dentro da sua classe TranspiladorJavaScript

    visitarEscreva(no) {
        // Pega a lista de coisas a serem escritas (no.expressoes é um array)
        // e visita cada uma delas para convertê-las em string JS.
        const args = no.expressoes.map(expr => this.visitar(expr)).join(', ');

        // Usa o escritor para adicionar a linha do console.log ao resultado final.
        this.escritor.adicionarLinha(`console.log(${args});`);
    }
    
    // Exemplo para Decl.VarDeclaracoes (similar ao visitVarDeclaracoesDeclaracao)// Em TranspiladorJS.js, dentro da classe

   // Em TranspiladorJS.js

  // Em TranspiladorJS.js

  visitarVarDeclaracoes(no) {
    for (const variavel of no.variaveis) {
        this.tiposVariaveis.set(variavel.nome.lexema, variavel.tipoDado.tipo);
        if (variavel.dimensoes && variavel.dimensoes.length > 0) {
            // Se tiver mais de uma dimensão, é uma matriz
            if (variavel.dimensoes.length > 1) {
                const linhas = variavel.dimensoes[0];
                const colunas = variavel.dimensoes[1];
                this.escritor.adicionarLinha(`let ${variavel.nome.lexema} = Array.from({ length: ${linhas} }, () => new Array(${colunas}));`);
            } else {
                // Senão, é um vetor simples
                const tamanho = variavel.dimensoes[0];
                this.escritor.adicionarLinha(`let ${variavel.nome.lexema} = new Array(${tamanho});`);
            }
        } else {
            this.escritor.adicionarLinha(`let ${variavel.nome.lexema};`);
        }
    }
}
   // Adicione este método dentro da sua classe TranspiladorJavaScript

   visitarEscreva(no) {
    // Pega a lista de coisas a serem escritas (no.expressoes é um array)
    // e visita cada uma delas para convertê-las em string JS.
    const args = no.expressoes.map(expr => this.visitar(expr)).join(', ');

    // Usa o escritor para adicionar a linha do console.log ao resultado final.
    this.escritor.adicionarLinha(`console.log(${args});`);
}
    
    // Exemplo para Expr.Atribuicao
    visitarAtribuicao(no) {
        const valor = this.visitar(no.valor);
        // Retorna a string da atribuição, que será usada por um nó pai (Expressao)
        return `${no.nome.lexema} = ${valor}`;
    }

    // Exemplo para Decl.Expressao
    visitarExpressao(no) {
        const expressaoStr = this.visitar(no.expressao);
        this.escritor.adicionarLinha(`${expressaoStr};`);
    }

    // Exemplo para Expr.Literal (similar ao visitLiteralExpressao)
    visitarLiteral(no) {
        if (typeof no.valor === 'string') {
            return `"${no.valor}"`; // Coloca aspas em strings
        }
        return no.valor;
    }

    // Exemplo para Expr.Variavel
    visitarVariavel(no) {
        return no.nome.lexema;
    }

    // ... E assim por diante, você precisará criar um método para cada nó:
    // visitarSe(no), visitarPara(no), visitarEnquanto(no), visitarBinario(no), etc.

    // Métodos de conversão de expressões
    visitarBinario(no) {
        const esquerda = this.visitar(no.esquerda);
        const operador = this.operadores.get(no.operador.tipo) || '???';
        const direita = this.visitar(no.direita);
        return `(${esquerda} ${operador} ${direita})`;
    }

    // Em TranspiladorJS.js, dentro da classe

visitarLer(no) {
    const nomeVariavel = no.variavel.lexema;
    // Opcional: Adicionar a mensagem que o Elias usou.
    // Precisaríamos modificar a AST para incluir essa mensagem, mas por agora,
    // um prompt simples funciona.
    this.escritor.adicionarLinha(`${nomeVariavel} = prompt("Digite um valor:");`);
}

    visitarLogico(no) {
        // A lógica é a mesma do Binario, mas podemos separar por clareza.
        const esquerda = this.visitar(no.esquerda);
        const operador = this.operadores.get(no.operador.tipo) || '???';
        const direita = this.visitar(no.direita);
        return `(${esquerda} ${operador} ${direita})`;
    }

    visitarUnario(no) {
        const operador = this.operadores.get(no.operador.tipo) || '???';
        const direita = this.visitar(no.direita);
        return `${operador}${direita}`;
    }

    visitarExpParentizada(no) {
        const expressao = this.visitar(no.grupo.expressao);
        return `(${expressao})`;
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
        const inicializacao = this.visitar(no.inicializacao).replace(';', ''); // Remove o ';' extra
        const condicao = this.visitar(no.condicao);
        const incremento = this.visitar(no.incremento).replace(';', ''); // Remove o ';' extra

        this.escritor.adicionarLinha(`for (${inicializacao}; ${condicao}; ${incremento}) {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        this.escritor.adicionarLinha(`}`);
    }


    //Novos metodos de conversao PARTE 2 teste
    visitarRepita(no) {
        this.escritor.adicionarLinha(`do {`);
        this.escritor.indentar();
        this.visitar(no.corpo);
        this.escritor.removerIndentacao();
        // A condição do 'repita..ate' é o oposto do 'do..while'
        const condicao = this.visitar(no.condicao);
        this.escritor.adicionarLinha(`} while (!(${condicao}));`);
    }
    
    // --- MÉTODOS DE VISITAÇÃO PARA EXPRESSÕES ---
    // (Estes métodos retornam strings)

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

    visitarLiteral(no) {
        if (typeof no.valor === 'string') {
            return `"${no.valor}"`; // Adiciona aspas em strings
        }
        return no.valor.toString(); // Converte booleans e números para string
    }
// Em TranspiladorJS.js, dentro da classe

visitarChamadaModulo(no) {
    // Uma chamada de módulo em Portugol ('somar;') vira uma
    // chamada de função em JavaScript ('somar();').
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