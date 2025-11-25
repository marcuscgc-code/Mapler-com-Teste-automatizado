// Arquivo: analisador/Interpretador.js (VERSÃO FINAL E CORRIGIDA)

import { Vetor } from '../vetor.js';
import { Ambiente } from '../ambiente.js';
import { obterTipoDoValor, converterInputString } from '../checadorTipos.js';

// Classe auxiliar para guardar a definição de um módulo e torná-lo "chamável"
class ModuloChamavel {
    constructor(declaracao) {
        this.declaracao = declaracao;
    }

    async chamar(interpretador) {
        try {
            // Tenta executar o corpo da função normalmente
            await interpretador.executarBloco(this.declaracao.corpo, interpretador.ambiente);
        } catch (erro) {
            // Se for o nosso "erro" de retorno, pegamos o valor e devolvemos suavemente
            if (erro.tipo === 'RETORNO_FUNCAO') {
                return erro.valor;
            }
            // Se for um erro de verdade (bug), repassamos pra frente
            throw erro;
        }
        return null; // Se a função acabar sem 'retorne', devolve nulo
    }
}

export class Interpretador {
    constructor(eventosService) {
        this.eventosService = eventosService;
        this.ambiente = new Ambiente(); // O ambiente é criado junto com o interpretador
        this.resolverInput = null;
    }

    async interpretar(ast) {
      if (!ast) {
          this.erro("Erro de sintaxe impediu a execucao.");
          return;
      }
      
      this.ambiente = new Ambiente();

      try {
          const corpoPrincipal = ast.corpo.declaracoes;
          const definicoesModulos = ast.modulos;

          // --- O NOVO SISTEMA DE TRÊS PASSOS ---

          // 1º PASSO: Declarar todas as variáveis e módulos primeiro.
          for (const comando of corpoPrincipal) {
              if (comando.tipo === 'VarDeclaracoes') {
                  await this.visitarVarDeclaracoes(comando);
              }
          }

          // 2º PASSO: Registrar as definições dos módulos.
          if (definicoesModulos && definicoesModulos.length > 0) {
              for (const modulo of definicoesModulos) {
                  await this.visitarModulo(modulo);
              }
          }

          // 3º PASSO: Executar o resto do código (atribuições, chamadas, etc.).
          for (const comando of corpoPrincipal) {
              if (comando.tipo !== 'VarDeclaracoes') {
                  await this.executarDeclaracao(comando);
              }
          }

      } catch (erro) {
        if(erro.tipo === 'RETORNO_FUNCAO') {
          return;
      }
      this.erro(erro.message || erro);
  }
}
    async executarBloco(bloco, ambiente) {
        for (const declaracao of bloco.declaracoes) {
            await this.executarDeclaracao(declaracao);
        }
    }

    async executarDeclaracao(declaracao) {
        if (!declaracao) return;

        // Padrão Visitor: chama o método específico para cada tipo de nó
        const nomeMetodo = `visitar${declaracao.tipo}`;
        if (this[nomeMetodo]) {
            return await this[nomeMetodo](declaracao);
        } else {
            this.erro(`Declaracao desconhecida no interpretador: ${declaracao.tipo}`);
        }
    }

    // --- MÉTODOS DE VISITAÇÃO PARA DECLARAÇÕES ---

    async visitarVarDeclaracoes(declaracao) {
        for (const variavel of declaracao.variaveis) {
            if (variavel.tipoDado.tipo === 'TIPO_MODULO') {
                this.ambiente.definir(variavel.nome.lexema, variavel.tipoDado.tipo, null);
                continue;
            }
            let valorInicial = null;
            if (variavel.dimensoes && variavel.dimensoes.length > 0) {
                valorInicial = new Vetor(variavel.tipoDado.tipo, variavel.dimensoes);
            }
            this.ambiente.definir(variavel.nome.lexema, variavel.tipoDado.tipo, valorInicial);
        }
    }

    async visitarExpressao(declaracao) {
        this.avaliarExpressao(declaracao.expressao);
    }

    async visitarEscreva(declaracao) {
        const valores = declaracao.expressoes.map(expr => {
            const val = this.avaliarExpressao(expr);
            if (typeof val === 'boolean') return val ? 'verdadeiro' : 'falso';
            return val !== null && val !== undefined ? val.toString() : 'nulo';
        });
        this.eventosService.notificar("ESCREVER", valores.join(""));
    }

    async visitarSe(declaracao) {
        const condicaoSe = this.avaliarExpressao(declaracao.condicao);
        if (condicaoSe) {
            await this.executarBloco(declaracao.entao, this.ambiente);
        } else if (declaracao.senao) {
            await this.executarBloco(declaracao.senao, this.ambiente);
        }
    }

    async visitarEnquanto(declaracao) {
        while (this.avaliarExpressao(declaracao.condicao)) {
            await this.executarBloco(declaracao.corpo, this.ambiente);
        }
    }
    
    async visitarRepita(declaracao) {
        do {
            await this.executarBloco(declaracao.corpo, this.ambiente);
        } while (!this.avaliarExpressao(declaracao.condicao));
    }

    async visitarPara(declaracao) {
        await this.avaliarExpressao(declaracao.inicializacao);
        while (this.avaliarExpressao(declaracao.condicao)) {
            await this.executarBloco(declaracao.corpo, this.ambiente);
            await this.avaliarExpressao(declaracao.incremento);
        }
    }

    async visitarLer(declaracao) {
        const promiseDoInput = new Promise((resolve) => { this.resolverInput = resolve; });
        this.eventosService.notificar("INPUT_SOLICITADO");
        const valorLido = await promiseDoInput;
        const tipoVariavel = this.ambiente.tipos.get(declaracao.variavel.lexema);
        const valorConvertido = converterInputString(valorLido, tipoVariavel);
        this.ambiente.atribuir(declaracao.variavel, valorConvertido);
    }
    
    async visitarModulo(declaracao) {
        const modulo = new ModuloChamavel(declaracao);
        // ATRIBUI a definição do módulo à variável já declarada.
       this.ambiente.definir(declaracao.nome.lexema, 'TIPO_MODULO', modulo);
    }

    async visitarChamadaModulo(declaracao) {
        const moduloChamavel = this.ambiente.obter(declaracao.nome);
        if (moduloChamavel && moduloChamavel instanceof ModuloChamavel) {
            await moduloChamavel.chamar(this);
        } else {
            throw new Error(`Erro: '${declaracao.nome.lexema}' nao e um modulo chamavel ou nao foi definido.`);
        }
    }

    // --- MÉTODOS DE VISITAÇÃO PARA EXPRESSÕES ---

    avaliarExpressao(expr) {
        if (!expr) return null;
        const nomeMetodo = `visitar${expr.tipo}`;
        if (this[nomeMetodo]) {
            return this[nomeMetodo](expr);
        } else {
            this.erro(`Expressão desconhecida no interpretador: ${expr.tipo}`);
        }
    }

    visitarAtribuicao(expr) {
        const valor = this.avaliarExpressao(expr.valor);
        this.ambiente.atribuir(expr.nome, valor);
        return valor;
    }

    visitarAtribuicaoArray(expr) {
        const valorAtribuir = this.avaliarExpressao(expr.valor);
        const vetor = this.ambiente.obter(expr.nome);
        const indices = expr.indices.map(idx => this.avaliarExpressao(idx));
        vetor.atribuir(indices, valorAtribuir);
        return valorAtribuir;
    }

    visitarBinario(expr) {
        const esquerda = this.avaliarExpressao(expr.esquerda);
        const direita = this.avaliarExpressao(expr.direita);
        return this.avaliarOperacaoBinaria(expr.operador.tipo, esquerda, direita);
    }

    visitarLogico(expr) {
        const esquerda = this.avaliarExpressao(expr.esquerda);
        if (expr.operador.tipo === "OU") {
            if (esquerda) return true;
        } else { // E
            if (!esquerda) return false;
        }
        return this.avaliarExpressao(expr.direita);
    }

    visitarUnario(expr) {
        const direita = this.avaliarExpressao(expr.direita);
        switch (expr.operador.tipo) {
            case "NAO": return !direita;
            case "MENOS": return -direita;
        }
        return null;
    }

    visitarExpParentizada(expr) {
        return this.avaliarExpressao(expr.grupo.expressao);
    }

    visitarVariavel(expr) {
        return this.ambiente.obter(expr.nome);
    }

    visitarVariavelArray(expr) {
        const vetor = this.ambiente.obter(expr.nome);
        const indices = expr.indices.map(idx => this.avaliarExpressao(idx));
        return vetor.obter(indices);
    }

    visitarLiteral(expr) {
        return expr.valor;
    }
    
    avaliarOperacaoBinaria(operadorTipo, esquerda, direita) {
        switch (operadorTipo) {
          case "MAIS": return esquerda + direita;
          case "MENOS": return esquerda - direita;
          case "ASTERISCO": return esquerda * direita;
          case "BARRA": return esquerda / direita;
          case "RESTO": return esquerda % direita;
          case "IGUAL": return esquerda === direita;
          case "DIFERENTE": return esquerda !== direita;
          case "MAIOR_QUE": return esquerda > direita;
          case "MENOR_QUE": return esquerda < direita;
          case "MAIOR_IGUAL": return esquerda >= direita;
          case "MENOR_IGUAL": return esquerda <= direita;
          default:
            this.erro(`Operador binário não implementado: ${operadorTipo}`);
        }
    }
    
    erro(mensagem) {
        console.error("Erro de execução:", mensagem);
        if (this.eventosService) {
          this.eventosService.notificar("ERRO", mensagem);
        }
        throw new Error(mensagem);
    }

    // Adicione isso junto com os outros métodos visitar...

async visitarRetorne(declaracao) {
    let valor = null;
    if (declaracao.valor) {
        valor = this.avaliarExpressao(declaracao.valor);
    }
    
    // O "Pulo do Gato": Lançamos um objeto especial para interromper o fluxo
    throw { tipo: 'RETORNO_FUNCAO', valor: valor };
}
}