// Arquivo: analisador/Interpretador.js (VERSÃO FINAL COM CORREÇÃO NO LER)

import { Vetor } from "../vetor.js";
import { Ambiente } from "../ambiente.js";
//import { obterTipoDoValor, converterInputString } from "../checadorTipos.js";
import { TiposToken } from "../tiposToken.js";

// Classe auxiliar para guardar a definição de um módulo e torná-lo "chamável"
class ModuloChamavel {
  constructor(declaracao) {
    this.declaracao = declaracao; // nó Decl.Modulo
  }

  async chamar(interpretador, argumentos) {
    // Guarda o ambiente atual
    const ambienteAnterior = interpretador.ambiente;

    // Cria um novo ambiente local, encadeado (Closure)
    const ambienteLocal = new Ambiente(ambienteAnterior);
    interpretador.ambiente = ambienteLocal;

    try {
      // Liga parâmetros formais aos argumentos recebidos
      const params = this.declaracao.parametros || [];
      for (let i = 0; i < params.length; i++) {
        const param = params[i];
        const valorArg = i < argumentos.length ? argumentos[i] : null;

        // Define no escopo local
        ambienteLocal.definir(param.nome.lexema, param.tipo.tipo, valorArg);
      }

      // Executa o corpo do módulo no ambiente local
      await interpretador.executar(this.declaracao.corpo);
    } catch (erro) {
      // Tratamento de Retorno
      if (erro.tipo === "RETORNO_FUNCAO") {
        interpretador.ambiente = ambienteAnterior;
        return erro.valor;
      }
      interpretador.ambiente = ambienteAnterior;
      throw erro;
    }

    // Restaura o ambiente anterior ao finalizar
    interpretador.ambiente = ambienteAnterior;
    return null;
  }
}

export class Interpretador {
  constructor(eventosService) {
    this.eventosService = eventosService;
    this.ambiente = new Ambiente();
    this.resolverInput = null;
  }

  // ==========================================
  // PONTO DE ENTRADA
  // ==========================================
  async interpretar(ast) {
    if (!ast) {
      this.erro("Erro de sintaxe impediu a execucao.");
      return;
    }

    this.ambiente = new Ambiente();

    try {
      if (ast.aceitar) {
        await ast.aceitar(this);
      } else {
        throw new Error("AST inválida: Nó raiz não possui método 'aceitar'.");
      }
    } catch (erro) {
      if (erro.tipo === "RETORNO_FUNCAO") return;
      // Correção C1 (auditoria pré-deploy): se o erro já foi notificado
      // e logado por this.erro() (ex.: lançado de dentro de um método
      // visitarX, como visitarLer), apenas propaga — sem chamar
      // this.erro() de novo, o que duplicaria a notificação e o log.
      if (erro && erro.jaNotificado) throw erro;
      this.erro(erro.message || erro);
    }
  }

  // ==========================================
  // HELPERS DE EXECUÇÃO
  // ==========================================

  async executar(declaracao) {
    if (!declaracao) return;
    try {
      return await declaracao.aceitar(this);
    } catch (e) {
      if (e.message && e.message.includes("aceitar is not a function")) {
        const nomeMetodo = `visitar${declaracao.tipo}`;
        if (this[nomeMetodo]) return await this[nomeMetodo](declaracao);
      }
      throw e;
    }
  }

  async avaliar(expressao) {
    if (!expressao) return null;
    try {
      return await expressao.aceitar(this);
    } catch (e) {
      if (e.message && e.message.includes("aceitar is not a function")) {
        const nomeMetodo = `visitar${expressao.tipo}`;
        if (this[nomeMetodo]) return await this[nomeMetodo](expressao);
      }
      throw e;
    }
  }

  async executarBloco(declaracoes, ambiente) {
    const anterior = this.ambiente;
    try {
      this.ambiente = ambiente;
      for (const declaracao of declaracoes) {
        await this.executar(declaracao);
      }
    } finally {
      this.ambiente = anterior;
    }
  }

  // ==========================================
  // VISITANTES - DECLARAÇÕES
  // ==========================================

  async visitarPrograma(no) {
    // 1. Variáveis Globais
    for (const v of no.variaveis) {
      await this.executar(v);
    }

    // 2. Registrar Módulos (Hoisting)
    for (const m of no.modulos) {
      await this.visitarModulo(m);
    }

    // 3. Corpo Principal
    for (const stmt of no.corpo) {
      await this.executar(stmt);
    }
  }

  async visitarVarDeclaracoes(declaracao) {
    for (const variavel of declaracao.variaveis) {
      if (variavel.tipoDado.tipo === "TIPO_MODULO") {
        this.ambiente.definir(
          variavel.nome.lexema,
          variavel.tipoDado.tipo,
          null
        );
        continue;
      }
      let valorInicial = null;
      if (variavel.dimensoes && variavel.dimensoes.length > 0) {
        valorInicial = new Vetor(variavel.tipoDado.tipo, variavel.dimensoes);
        this.ambiente.definir(variavel.nome.lexema, "TIPO_VETOR", valorInicial);
      } else {
        this.ambiente.definir(
          variavel.nome.lexema,
          variavel.tipoDado.tipo,
          valorInicial
        );
      }
    }
  }

  async visitarModulo(declaracao) {
    const modulo = new ModuloChamavel(declaracao);
    this.ambiente.definir(declaracao.nome.lexema, "TIPO_MODULO", modulo);
  }

  async visitarChamadaModulo(declaracao) {
    const moduloChamavel = this.ambiente.obter(declaracao.identificador);
    if (moduloChamavel && moduloChamavel instanceof ModuloChamavel) {
      await moduloChamavel.chamar(this, []);
    } else {
      throw new Error(
        `Erro: '${declaracao.identificador.lexema}' nao e um modulo chamavel ou nao foi definido.`
      );
    }
  }

  async visitarBloco(declaracao) {
    await this.executarBloco(declaracao.declaracoes, this.ambiente);
  }

  async visitarEscreva(declaracao) {
    const valores = [];
    for (const expr of declaracao.expressoes) {
      const val = await this.avaliar(expr);
      if (typeof val === "boolean") valores.push(val ? "verdadeiro" : "falso");
      else
        valores.push(
          val !== null && val !== undefined ? val.toString() : "nulo"
        );
    }
    this.eventosService.notificar("ESCREVER", valores.join(""));
  }

  async visitarSe(declaracao) {
    const condicaoSe = await this.avaliar(declaracao.condicao);
    if (condicaoSe) {
      await this.executar(declaracao.entaoBloco);
    } else if (declaracao.senaoBloco) {
      await this.executar(declaracao.senaoBloco);
    }
  }

  async visitarEnquanto(declaracao) {
    while (await this.avaliar(declaracao.condicao)) {
      await this.executar(declaracao.corpo);
    }
  }

  async visitarRepita(declaracao) {
    do {
      await this.executar(declaracao.corpo);
    } while (!(await this.avaliar(declaracao.condicao)));
  }

  async visitarPara(declaracao) {
    await this.avaliar(declaracao.inicializacao);
    
    // Avalia o limite uma única vez no início
    const limiteValor = await this.avaliar(declaracao.condicao.direita);
    const varNomeToken = declaracao.inicializacao.nome;
    const op = declaracao.condicao.operador.tipo;

    const verificarCondicao = () => {
      const valorAtual = this.ambiente.obter(varNomeToken);
      if (op === TiposToken.MAIOR_IGUAL) {
        return valorAtual >= limiteValor;
      } else {
        return valorAtual <= limiteValor;
      }
    };

    while (verificarCondicao()) {
      await this.executar(declaracao.corpo);
      await this.avaliar(declaracao.incremento);
    }
  }

  // --- CORREÇÃO IMPORTANTE AQUI ---
  async visitarLer(declaracao) {
    const promiseDoInput = new Promise((resolve) => {
      this.resolverInput = resolve;
    });
    this.eventosService.notificar("INPUT_SOLICITADO");

    // O valor vem do navegador sempre como string (ex: "10")
    const valorLido = await promiseDoInput;

    // Correção B5 (auditoria pré-deploy): prompt() retorna null quando o
    // usuário cancela a caixa de entrada. Sem esta checagem, o código
    // abaixo chamaria valorLido.trim() sobre null e lançaria um TypeError
    // não controlado. Trata como um erro de execução normal.
    if (valorLido === null || valorLido === undefined) {
      this.erro("Leitura cancelada pelo usuário.");
      return;
    }

    // --- 1. Lógica de Inferência de Tipo (Mantida do teu código) ---
    let valorConvertido = valorLido;

    if (valorLido === "verdadeiro") {
      valorConvertido = true;
    } else if (valorLido === "falso") {
      valorConvertido = false;
    } else if (!isNaN(valorLido) && valorLido.trim() !== "") {
      // É um número
      if (valorLido.includes(".")) {
        valorConvertido = parseFloat(valorLido);
      } else {
        valorConvertido = parseInt(valorLido, 10);
      }
    }

    // --- 2. Atribuição do Valor ---

    // CASO A: Variável Simples (ex: ler a;)
    if (declaracao.variavel.tipo === "Variavel") {
      const nomeToken = declaracao.variavel.nome;
      this.ambiente.atribuir(nomeToken, valorConvertido);
    }
    // CASO B: Vetor ou Matriz (ex: ler v[0];) - NOVO!
    else if (declaracao.variavel.tipo === "VariavelArray") {
      const nomeToken = declaracao.variavel.nome;

      // Busca o objeto Vetor na memória
      const vetor = this.ambiente.obter(nomeToken);

      // Avalia os índices (ex: se for v[i], descobre quanto vale i)
      const indices = [];
      for (const idx of declaracao.variavel.indices) {
        indices.push(await this.avaliar(idx));
      }

      // Chama o método do vetor para guardar o valor na posição certa
      vetor.atribuir(indices, valorConvertido);
    }
  }

  async visitarRetorne(declaracao) {
    let valor = null;
    if (declaracao.valor) {
      valor = await this.avaliar(declaracao.valor);
    }
    throw { tipo: "RETORNO_FUNCAO", valor: valor };
  }

  // ==========================================
  // VISITANTES - EXPRESSÕES
  // ==========================================

  async avaliarExpressao(expr) {
    return this.avaliar(expr);
  }

  async visitarLiteral(expr) {
    return expr.valor;
  }

  async visitarVariavel(expr) {
    return this.ambiente.obter(expr.nome);
  }

  async visitarAtribuicao(expr) {
    const valor = await this.avaliar(expr.valor);
    this.ambiente.atribuir(expr.nome, valor);
    return valor;
  }

  async visitarAtribuicaoArray(expr) {
    const valorAtribuir = await this.avaliar(expr.valor);
    const vetor = this.ambiente.obter(expr.nome);
    const indices = [];
    for (const idx of expr.indices) {
      indices.push(await this.avaliar(idx));
    }
    vetor.atribuir(indices, valorAtribuir);
    return valorAtribuir;
  }

  async visitarVariavelArray(expr) {
    const vetor = this.ambiente.obter(expr.nome);
    const indices = [];
    for (const idx of expr.indices) {
      indices.push(await this.avaliar(idx));
    }
    return vetor.obter(indices);
  }

  async visitarBinario(expr) {
    const esquerda = await this.avaliar(expr.esquerda);
    const direita = await this.avaliar(expr.direita);
    const op = expr.operador.tipo;

    switch (op) {
      case TiposToken.MAIS:
        return esquerda + direita;
      case TiposToken.MENOS:
        return esquerda - direita;
      case TiposToken.ASTERISCO:
        return esquerda * direita;
      case TiposToken.BARRA:
        return esquerda / direita;
      case TiposToken.RESTO:
        return esquerda % direita;
      case TiposToken.IGUAL:
        return esquerda === direita;
      case TiposToken.DIFERENTE:
        return esquerda !== direita;
      case TiposToken.MAIOR_QUE:
        return esquerda > direita;
      case TiposToken.MENOR_QUE:
        return esquerda < direita;
      case TiposToken.MAIOR_IGUAL:
        return esquerda >= direita;
      case TiposToken.POTENCIA:
        return Math.pow(esquerda, direita);
      case TiposToken.MENOR_IGUAL:
        return esquerda <= direita;
      default:
        this.erro(`Operador binário não implementado: ${op}`);
    }
  }

  async visitarLogico(expr) {
    const esquerda = await this.avaliar(expr.esquerda);
    if (expr.operador.tipo === TiposToken.OU) {
      if (esquerda) return true;
    } else {
      // E
      if (!esquerda) return false;
    }
    return await this.avaliar(expr.direita);
  }

  async visitarUnario(expr) {
    const direita = await this.avaliar(expr.direita);
    switch (expr.operador.tipo) {
      case TiposToken.NAO:
        return !direita;
      case TiposToken.MENOS:
        return -direita;
    }
    return null;
  }

  async visitarExpParentizada(expr) {
    return await this.avaliar(expr.grupo.expressao);
  }

  async visitarGrupo(expr) {
    return await this.avaliar(expr.expressao);
  }

  async visitarChamada(expr) {
    const calleeValor = await this.avaliar(expr.callee);
    const argumentos = [];
    for (const arg of expr.argumentos) {
      argumentos.push(await this.avaliar(arg));
    }

    if (calleeValor && calleeValor instanceof ModuloChamavel) {
      return await calleeValor.chamar(this, argumentos);
    }

    this.erro(
      `Tentativa de chamar algo que não é módulo/função: ${
        expr.callee.nome?.lexema || "desconhecido"
      }`
    );
  }
  erro(mensagem) {
    console.error("Erro de execução:", mensagem);
    if (this.eventosService) {
      this.eventosService.notificar("ERRO", mensagem);
    }
    // Correção C1 (auditoria pré-deploy): marca a exceção como "já
    // notificada" (mensagem já publicada no EventosService e já
    // registrada no console, acima). Quem capturar esta exceção mais
    // adiante (ex.: main.js:executeFromAST) usa esta marca para não
    // notificar/logar o mesmo erro pela segunda vez.
    const erroNotificado = new Error(mensagem);
    erroNotificado.jaNotificado = true;
    throw erroNotificado;
  }
}
