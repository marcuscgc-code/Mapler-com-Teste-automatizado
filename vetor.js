import { obterTipoDoValor } from './checadorTipos.js';

export class Vetor {
  /**
   * @param {string} tipoElemento O tipo dos elementos que este vetor vai guardar (ex: 'TIPO_INTEIRO')
   * @param {number[]} dimensoes Um array com os tamanhos de cada dimensão.
   */
  constructor(tipoElemento, dimensoes) {
    this.tipoElemento = tipoElemento; // <-- Guarda o tipo esperado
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
    // Converte índices 1-based (Portugol) para 0-based (JS)
    const internos = indices.map(i => i - 1);

    let alvo = this.valores;
    for (let i = 0; i < internos.length; i++) {
      const indice = internos[i];
      if (!Array.isArray(alvo) || indice < 0 || indice >= alvo.length) {
        throw new Error(`Erro: Indice [${indice + 1}] fora dos limites do vetor/matriz.`);
      }
      alvo = alvo[indice];
    }
    return alvo;
  }

  atribuir(indices, valor) {
    // CHECAGEM DE TIPO
    const tipoDoValor = obterTipoDoValor(valor);
    if (
      tipoDoValor !== this.tipoElemento &&
      !(this.tipoElemento === 'TIPO_REAL' && tipoDoValor === 'TIPO_INTEIRO')
    ) {
      throw new Error(
        `Erro de tipo: O vetor espera valores do tipo ${this.tipoElemento}, mas recebeu ${tipoDoValor}.`
      );
    }

    // Converte índices 1-based (Portugol) para 0-based (JS)
    const internos = indices.map(i => i - 1);

    let alvo = this.valores;
    for (let i = 0; i < internos.length - 1; i++) {
      const indice = internos[i];
      if (!Array.isArray(alvo) || indice < 0 || indice >= alvo.length) {
        throw new Error(`Erro: Indice [${indice + 1}] fora dos limites.`);
      }
      alvo = alvo[indice];
    }

    const ultimoIndice = internos[internos.length - 1];
    if (!Array.isArray(alvo) || ultimoIndice < 0 || ultimoIndice >= alvo.length) {
      throw new Error(`Erro: Indice final [${ultimoIndice + 1}] fora dos limites.`);
    }
    alvo[ultimoIndice] = valor;
  }
}
