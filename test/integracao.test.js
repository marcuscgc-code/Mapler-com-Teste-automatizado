// =============================================================================
// Arquivo: test/integracao.test.js
// Suíte de Testes de Integração — Fluxo Completo: Lexer → Parser → Interpretador
// Framework: Jest (ESM)
// =============================================================================

import { jest } from '@jest/globals';
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { Interpretador } from '../analisador/Interpretador.js';
import { EventosService } from '../eventosService.js';

// =============================================================================
// HELPERS DE TESTE
// =============================================================================

/**
 * Executa um código Portugol completo SEM entrada de usuário.
 * Retorna o mock do callback para inspecionar chamadas de ESCREVER e ERRO.
 */
async function executarCodigo(codigo) {
  const mockCallback = jest.fn();
  const eventos = new EventosService(mockCallback);
  const lexico = new AnalisadorLexico(eventos);
  const sintatico = new AnalisadorSintatico(eventos);
  const interpretador = new Interpretador(eventos);

  const tokens = lexico.scanTokens(codigo);
  const ast = sintatico.parse(tokens);

  if (!ast) {
    const erros = mockCallback.mock.calls.filter(c => c[0] === 'ERRO');
    throw new Error(
      `Erro de Sintaxe no Teste (AST Nula). Erros: ${JSON.stringify(erros)}`
    );
  }

  await interpretador.interpretar(ast);
  return mockCallback;
}

/**
 * Executa um código Portugol que contém comandos `ler`, simulando
 * as entradas do usuário via resolução da Promise interna.
 * @param {string} codigo - Código Portugol a ser executado.
 * @param {string[]} entradas - Fila de valores que serão injetados em cada `ler`.
 */
async function executarComEntrada(codigo, entradas = []) {
  let indiceEntrada = 0;
  const mockCallback = jest.fn();
  let interpretador;

  const eventos = new EventosService((tipo, mensagem) => {
    mockCallback(tipo, mensagem);
    if (tipo === 'INPUT_SOLICITADO') {
      const proximaEntrada = entradas[indiceEntrada++];
      if (interpretador && interpretador.resolverInput) {
        interpretador.resolverInput(proximaEntrada);
      }
    }
  });

  const lexico = new AnalisadorLexico(eventos);
  const sintatico = new AnalisadorSintatico(eventos);
  interpretador = new Interpretador(eventos);

  const tokens = lexico.scanTokens(codigo);
  const ast = sintatico.parse(tokens);

  if (!ast) {
    const erros = mockCallback.mock.calls.filter(c => c[0] === 'ERRO');
    throw new Error(
      `Erro de Sintaxe no Teste (AST Nula). Erros: ${JSON.stringify(erros)}`
    );
  }

  await interpretador.interpretar(ast);
  return mockCallback;
}

/**
 * Filtra apenas as chamadas de ESCREVER do mock, retornando
 * um array com as mensagens emitidas em ordem.
 */
function obterSaidas(mockCallback) {
  return mockCallback.mock.calls
    .filter(c => c[0] === 'ESCREVER')
    .map(c => c[1]);
}

// =============================================================================
// CENÁRIO 1: MATRIZES (Arrays Multidimensionais)
// =============================================================================

describe('Integração — Matrizes (Arrays 2D)', () => {

  it('deve criar uma matriz 2x2, atribuir valores e ler corretamente', async () => {
    const codigo = `
      variaveis
        m: vetor[2][2] de inteiro;
      inicio
        m[0][0] <- 1;
        m[0][1] <- 2;
        m[1][0] <- 3;
        m[1][1] <- 4;
        escrever m[0][0];
        escrever m[0][1];
        escrever m[1][0];
        escrever m[1][1];
      fim.
    `;

    const mock = await executarCodigo(codigo);
    const saidas = obterSaidas(mock);

    expect(saidas).toEqual(['1', '2', '3', '4']);
  });

  it('deve preencher uma matriz 3x3 com laço e somar a diagonal principal', async () => {
    const codigo = `
      variaveis
        m: vetor[3][3] de inteiro;
        i, j, soma: inteiro;
      inicio
        // Preenche a matriz: m[i][j] = i * 3 + j + 1
        para i de 0 ate 2 faca
          para j de 0 ate 2 faca
            m[i][j] <- i * 3 + j + 1;
          fim para;
        fim para;

        // Soma da diagonal principal: m[0][0] + m[1][1] + m[2][2]
        // = 1 + 5 + 9 = 15
        soma <- 0;
        para i de 0 ate 2 faca
          soma <- soma + m[i][i];
        fim para;

        escrever soma;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '15');
  });
});

// =============================================================================
// CENÁRIO 2: COMANDOS DE I/O (Ler e Escrever)
// =============================================================================

describe('Integração — Comandos de I/O (Ler e Escrever)', () => {

  it('deve ler um valor inteiro e escrever o dobro', async () => {
    const codigo = `
      variaveis
        n: inteiro;
      inicio
        ler n;
        escrever n * 2;
      fim.
    `;

    const mock = await executarComEntrada(codigo, ['7']);

    // Verifica que o INPUT foi solicitado
    expect(mock).toHaveBeenCalledWith('INPUT_SOLICITADO', undefined);

    // Verifica que o resultado correto foi escrito (7 * 2 = 14)
    expect(mock).toHaveBeenCalledWith('ESCREVER', '14');
  });

  it('deve ler dois valores e exibir a soma', async () => {
    const codigo = `
      variaveis
        a, b: inteiro;
      inicio
        ler a;
        ler b;
        escrever a + b;
      fim.
    `;

    const mock = await executarComEntrada(codigo, ['15', '25']);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '40');
  });

  it('deve ler uma cadeia e exibi-la corretamente', async () => {
    const codigo = `
      variaveis
        nome: cadeia;
      inicio
        ler nome;
        escrever "Ola, ", nome;
      fim.
    `;

    const mock = await executarComEntrada(codigo, ['Marcus']);
    expect(mock).toHaveBeenCalledWith('ESCREVER', 'Ola, Marcus');
  });

  it('deve ler um valor e gravar em posição de vetor', async () => {
    const codigo = `
      variaveis
        v: vetor[3] de inteiro;
      inicio
        ler v[1];
        escrever v[1];
      fim.
    `;

    const mock = await executarComEntrada(codigo, ['42']);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '42');
  });
});

// =============================================================================
// CENÁRIO 3: RECURSIVIDADE (Fatorial)
// =============================================================================

describe('Integração — Recursividade', () => {

  it('deve calcular o fatorial de 5 recursivamente (5! = 120)', async () => {
    const codigo = `
      variaveis
        resultado: inteiro;
        fatorial: modulo;
      inicio
        resultado <- fatorial(5);
        escrever resultado;
      fim.

      modulo fatorial(n: inteiro)
      inicio
        se n <= 1 entao
          retorne 1;
        fim se;
        retorne n * fatorial(n - 1);
      fim modulo;
    `;

    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '120');
  });

  it('deve calcular Fibonacci de 7 recursivamente (fib(7) = 13)', async () => {
    const codigo = `
      variaveis
        resultado: inteiro;
        fibonacci: modulo;
      inicio
        resultado <- fibonacci(7);
        escrever resultado;
      fim.

      modulo fibonacci(n: inteiro)
      inicio
        se n <= 0 entao
          retorne 0;
        fim se;
        se n = 1 entao
          retorne 1;
        fim se;
        retorne fibonacci(n - 1) + fibonacci(n - 2);
      fim modulo;
    `;

    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '13');
  });

  it('deve manter escopo isolado entre chamadas recursivas', async () => {
    // Garante que variáveis locais (parâmetros) não vazam entre chamadas
    const codigo = `
      variaveis
        contarAte: modulo;
      inicio
        contarAte(3);
      fim.

      modulo contarAte(n: inteiro)
      inicio
        se n > 0 entao
          escrever n;
          contarAte(n - 1);
        fim se;
      fim modulo;
    `;

    const mock = await executarCodigo(codigo);
    const saidas = obterSaidas(mock);

    // Deve imprimir 3, 2, 1 — provando que o escopo local de cada chamada é isolado
    expect(saidas).toEqual(['3', '2', '1']);
  });
});

// =============================================================================
// CENÁRIO 4: OPERADOR DE POTÊNCIA (^)
// =============================================================================

describe('Integração — Operador de Potência (^)', () => {

  it('deve calcular 2 ^ 3 = 8', async () => {
    const codigo = `
      variaveis
        resultado: inteiro;
      inicio
        resultado <- 2 ^ 3;
        escrever resultado;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '8');
  });

  it('deve calcular 3 ^ 0 = 1', async () => {
    const codigo = `
      variaveis
        resultado: inteiro;
      inicio
        resultado <- 3 ^ 0;
        escrever resultado;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '1');
  });

  it('deve calcular potência em expressão composta: 2 ^ 3 + 1 = 9', async () => {
    const codigo = `
      variaveis
        resultado: inteiro;
      inicio
        resultado <- 2 ^ 3 + 1;
        escrever resultado;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '9');
  });

  it('deve calcular potência com variáveis: base=5, exp=2 -> 25', async () => {
    const codigo = `
      variaveis
        base, expoente, resultado: inteiro;
      inicio
        base <- 5;
        expoente <- 2;
        resultado <- base ^ expoente;
        escrever resultado;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '25');
  });
});

// =============================================================================
// CENÁRIO 5: LAÇOS DE REPETIÇÃO ANINHADOS
// =============================================================================

describe('Integração — Laços de Repetição Aninhados', () => {

  it('deve executar PARA dentro de PARA e imprimir pares (i, j)', async () => {
    const codigo = `
      variaveis
        i, j: inteiro;
      inicio
        para i de 1 ate 2 faca
          para j de 1 ate 3 faca
            escrever i, ",", j;
          fim para;
        fim para;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    const saidas = obterSaidas(mock);

    expect(saidas).toEqual([
      '1,1', '1,2', '1,3',
      '2,1', '2,2', '2,3'
    ]);
  });

  it('deve executar ENQUANTO dentro de PARA (tabuada do 2 e do 3)', async () => {
    const codigo = `
      variaveis
        i, j: inteiro;
      inicio
        para i de 2 ate 3 faca
          j <- 1;
          enquanto j <= 3 faca
            escrever i * j;
            j <- j + 1;
          fim enquanto;
        fim para;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    const saidas = obterSaidas(mock);

    // Tabuada: 2*1=2, 2*2=4, 2*3=6, 3*1=3, 3*2=6, 3*3=9
    expect(saidas).toEqual(['2', '4', '6', '3', '6', '9']);
  });

  it('deve executar PARA com passo regressivo (contagem decrescente)', async () => {
    const codigo = `
      variaveis
        i: inteiro;
      inicio
        para i de 5 ate 1 passo -1 faca
          escrever i;
        fim para;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    const saidas = obterSaidas(mock);

    expect(saidas).toEqual(['5', '4', '3', '2', '1']);
  });

  it('deve executar REPITA/ATE aninhado com PARA', async () => {
    const codigo = `
      variaveis
        i, soma: inteiro;
      inicio
        soma <- 0;
        i <- 1;
        repita
          para i de i ate i faca
            soma <- soma + i;
          fim para;
          i <- i + 1;
        ate i > 3;
        escrever soma;
      fim.
    `;

    // Com o limite do laço PARA avaliado uma única vez no início (comportamento correto):
    // 1ª iteração do repita: i vai de 1 a 1 -> soma = 0 + 1 = 1. Fim do para, i vira 2.
    // Incremento fora do para: i <- i + 1 -> i vira 3.
    // Condição ate: 3 > 3 (falso) -> continua o repita.
    // 2ª iteração do repita: i vai de 3 a 3 -> soma = 1 + 3 = 4. Fim do para, i vira 4.
    // Incremento fora do para: i <- i + 1 -> i vira 5.
    // Condição ate: 5 > 3 (verdadeiro) -> fim.
    // Total soma = 4.
    const mock = await executarCodigo(codigo);
    expect(mock).toHaveBeenCalledWith('ESCREVER', '4');
  });
});

// =============================================================================
// CENÁRIO 6: INTEGRAÇÃO COMPLETA — CENÁRIOS DO MUNDO REAL
// =============================================================================

describe('Integração — Cenários Completos do Mundo Real', () => {

  it('deve calcular a média de um vetor de notas', async () => {
    const codigo = `
      variaveis
        notas: vetor[4] de real;
        i: inteiro;
        soma, media: real;
      inicio
        notas[0] <- 7.5;
        notas[1] <- 8.0;
        notas[2] <- 6.5;
        notas[3] <- 9.0;

        soma <- 0.0;
        para i de 0 ate 3 faca
          soma <- soma + notas[i];
        fim para;

        media <- soma / 4;
        escrever media;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    // (7.5 + 8.0 + 6.5 + 9.0) / 4 = 31.0 / 4 = 7.75
    expect(mock).toHaveBeenCalledWith('ESCREVER', '7.75');
  });

  it('deve executar Bubble Sort em um vetor de 5 elementos', async () => {
    const codigo = `
      variaveis
        v: vetor[5] de inteiro;
        i, j, temp: inteiro;
      inicio
        v[0] <- 5;
        v[1] <- 3;
        v[2] <- 8;
        v[3] <- 1;
        v[4] <- 4;

        // Bubble Sort
        para i de 0 ate 3 faca
          para j de 0 ate 3 faca
            se v[j] > v[j + 1] entao
              temp <- v[j];
              v[j] <- v[j + 1];
              v[j + 1] <- temp;
            fim se;
          fim para;
        fim para;

        // Imprime o vetor ordenado
        para i de 0 ate 4 faca
          escrever v[i];
        fim para;
      fim.
    `;

    const mock = await executarCodigo(codigo);
    const saidas = obterSaidas(mock);

    expect(saidas).toEqual(['1', '3', '4', '5', '8']);
  });

  it('deve usar módulo com parâmetros e retorno para calcular potência', async () => {
    const codigo = `
      variaveis
        resultado: inteiro;
        potencia: modulo;
      inicio
        resultado <- potencia(2, 10);
        escrever resultado;
      fim.

      modulo potencia(base: inteiro, exp: inteiro)
      variaveis
        resultado, i: inteiro;
      inicio
        resultado <- 1;
        para i de 1 ate exp faca
          resultado <- resultado * base;
        fim para;
        retorne resultado;
      fim modulo;
    `;

    const mock = await executarCodigo(codigo);
    // 2^10 = 1024
    expect(mock).toHaveBeenCalledWith('ESCREVER', '1024');
  });

  it('deve verificar se um número lido é primo', async () => {
    const codigo = `
      variaveis
        n, i: inteiro;
        primo: logico;
      inicio
        ler n;
        primo <- verdadeiro;

        se n <= 1 entao
          primo <- falso;
        fim se;

        i <- 2;
        enquanto i < n faca
          se n % i = 0 entao
            primo <- falso;
          fim se;
          i <- i + 1;
        fim enquanto;

        se primo entao
          escrever "PRIMO";
        senao
          escrever "NAO PRIMO";
        fim se;
      fim.
    `;

    const mock = await executarComEntrada(codigo, ['13']);
    expect(mock).toHaveBeenCalledWith('ESCREVER', 'PRIMO');
  });

  it('deve rejeitar 12 como não primo', async () => {
    const codigo = `
      variaveis
        n, i: inteiro;
        primo: logico;
      inicio
        ler n;
        primo <- verdadeiro;

        se n <= 1 entao
          primo <- falso;
        fim se;

        i <- 2;
        enquanto i < n faca
          se n % i = 0 entao
            primo <- falso;
          fim se;
          i <- i + 1;
        fim enquanto;

        se primo entao
          escrever "PRIMO";
        senao
          escrever "NAO PRIMO";
        fim se;
      fim.
    `;

    const mock = await executarComEntrada(codigo, ['12']);
    expect(mock).toHaveBeenCalledWith('ESCREVER', 'NAO PRIMO');
  });
});
