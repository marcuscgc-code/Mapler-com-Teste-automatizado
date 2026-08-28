import { obterTipoDoValor } from './checadorTipos.js';

export class Vetor {
  /**
   * @param {string} tipoElemento O tipo dos elementos (ex: 'TIPO_INTEIRO')
   * @param {number[]} dimensoes Array com os tamanhos (ex: [3, 3])
   */
  constructor(tipoElemento, dimensoes) {
    this.tipoElemento = tipoElemento;
    this.dimensoes = dimensoes;
    this.valores = this._criarEstrutura(this.dimensoes);
  }

  _criarEstrutura(dims) {
    if (!dims || dims.length === 0) { return null; }
    const criar = (d) => {
      if (d.length === 1) { return new Array(d[0]).fill(null); }
      const t = d[0]; const s = d.slice(1);
      const a = new Array(t);
      for (let i = 0; i < t; i++) { a[i] = criar(s); }
      return a;
    };
    return criar(dims);
  }

  obter(indices) {
    // ALTERAÇÃO: Removemos o .map(i => i - 1). 
    // Agora aceita índice 0 (Java/C style)
    const internos = indices; 

    let alvo = this.valores;
    for (let i = 0; i < internos.length; i++) {
      const indice = internos[i];
      
      // Validação: índice deve ser >= 0 e < tamanho
      if (!Array.isArray(alvo) || indice < 0 || indice >= alvo.length) {
        throw new Error(`Erro de Execução: Indice [${indice}] fora dos limites (Tamanho: ${alvo ? alvo.length : 0}).`);
      }
      alvo = alvo[indice];
    }
    return alvo;
  }

  atribuir(indices, valor) {
    // 1. CHECAGEM DE TIPO (Mantida da sua versão robusta)
    const tipoDoValor = obterTipoDoValor(valor);
    
    // Pequeno ajuste: Aceitar Inteiro em Real (coerção implícita comum)
    if (
      tipoDoValor !== this.tipoElemento &&
      !(this.tipoElemento === 'TIPO_REAL' && tipoDoValor === 'TIPO_INTEIRO')
    ) {
      // Se for apenas null (inicialização), deixamos passar
      if (valor !== null) {
          throw new Error(
            `Erro de tipo: O vetor espera ${this.tipoElemento}, mas recebeu ${tipoDoValor}.`
          );
      }
    }

    // ALTERAÇÃO: Índices diretos (Base 0)
    const internos = indices;

    let alvo = this.valores;
    
    // Navega até o penúltimo nível da matriz
    for (let i = 0; i < internos.length - 1; i++) {
      const indice = internos[i];
      if (!Array.isArray(alvo) || indice < 0 || indice >= alvo.length) {
        throw new Error(`Erro de Execução: Indice [${indice}] fora dos limites.`);
      }
      alvo = alvo[indice];
    }

    // Define o valor no último nível
    const ultimoIndice = internos[internos.length - 1];
    
    if (!Array.isArray(alvo) || ultimoIndice < 0 || ultimoIndice >= alvo.length) {
      throw new Error(`Erro de Execução: Indice final [${ultimoIndice}] fora dos limites.`);
    }
    
    alvo[ultimoIndice] = valor;
  }
}