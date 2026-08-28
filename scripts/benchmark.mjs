// =============================================================================
// Benchmark de Performance — Mapler Web
// Mede o tempo de Lexing + Parsing (geração de AST) de código Portugol médio
// ~100 linhas, com laços aninhados, vetores e módulos
// =============================================================================

import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js';

// Código Portugol representativo (~100 linhas com laços, vetores, módulos)
const CODIGO_BENCHMARK = `
variaveis
  notas: vetor[10] de real;
  nomes: vetor[10] de cadeia;
  i, j, n, temp_i: inteiro;
  soma, media, maior, menor: real;
  passou: logico;
  calcularMedia: modulo;
  bubbleSort: modulo;
  verificarAprovacao: modulo;
inicio
  n <- 10;
  notas[0] <- 7.5;
  notas[1] <- 8.0;
  notas[2] <- 4.5;
  notas[3] <- 9.5;
  notas[4] <- 6.0;
  notas[5] <- 7.0;
  notas[6] <- 5.5;
  notas[7] <- 8.5;
  notas[8] <- 3.0;
  notas[9] <- 9.0;

  bubbleSort;
  calcularMedia;
  verificarAprovacao;

  escrever "Notas ordenadas:";
  para i de 0 ate 9 faca
    escrever notas[i];
  fim para;

  escrever "Media:", media;

  se passou entao
    escrever "Turma aprovada!";
  senao
    escrever "Turma reprovada!";
  fim se;
fim.

modulo bubbleSort
variaveis
  temp: real;
inicio
  para i de 0 ate 8 faca
    para j de 0 ate 8 - i faca
      se notas[j] > notas[j + 1] entao
        temp <- notas[j];
        notas[j] <- notas[j + 1];
        notas[j + 1] <- temp;
      fim se;
    fim para;
  fim para;
fim modulo;

modulo calcularMedia
inicio
  soma <- 0.0;
  maior <- notas[0];
  menor <- notas[0];
  para i de 0 ate 9 faca
    soma <- soma + notas[i];
    se notas[i] > maior entao
      maior <- notas[i];
    fim se;
    se notas[i] < menor entao
      menor <- notas[i];
    fim se;
  fim para;
  media <- soma / 10;
fim modulo;

modulo verificarAprovacao
variaveis
  reprovados: inteiro;
inicio
  reprovados <- 0;
  para i de 0 ate 9 faca
    se notas[i] < 6.0 entao
      reprovados <- reprovados + 1;
    fim se;
  fim para;
  se reprovados <= 2 entao
    passou <- verdadeiro;
  senao
    passou <- falso;
  fim se;
fim modulo;
`;

const ITERACOES = 1000;

function criarEventosNoop() {
  return new EventosService(() => {});
}

function executarUmaVez() {
  const eventos = criarEventosNoop();
  const lexico = new AnalisadorLexico(eventos);
  const sintatico = new AnalisadorSintatico(eventos);
  const tokens = lexico.scanTokens(CODIGO_BENCHMARK);
  const ast = sintatico.parse(tokens);
  return { tokenCount: tokens.length, ast };
}

// ── Warm-up (aquece o motor V8 / JIT) ───────────────────────────────────────
console.log('Aquecendo motor V8...');
for (let i = 0; i < 50; i++) executarUmaVez();

// ── Contagem de linhas do código de teste ────────────────────────────────────
const linhas = CODIGO_BENCHMARK.trim().split('\n').length;
console.log(`\nCódigo Portugol de benchmark: ${linhas} linhas`);

// ── Benchmark principal ──────────────────────────────────────────────────────
console.log(`Executando ${ITERACOES} iterações...\n`);

const tempos = [];
let totalTokens = 0;

for (let i = 0; i < ITERACOES; i++) {
  const t0 = performance.now();
  const { tokenCount } = executarUmaVez();
  const t1 = performance.now();
  tempos.push(t1 - t0);
  totalTokens = tokenCount;
}

// ── Estatísticas ─────────────────────────────────────────────────────────────
tempos.sort((a, b) => a - b);
const media    = tempos.reduce((s, t) => s + t, 0) / ITERACOES;
const p50      = tempos[Math.floor(ITERACOES * 0.50)];
const p95      = tempos[Math.floor(ITERACOES * 0.95)];
const p99      = tempos[Math.floor(ITERACOES * 0.99)];
const minimo   = tempos[0];
const maximo   = tempos[ITERACOES - 1];

console.log('════════════════════════════════════════');
console.log('  BENCHMARK — Mapler Web (Lexer + Parser)');
console.log('════════════════════════════════════════');
console.log(`  Código benchmark  : ${linhas} linhas de Portugol`);
console.log(`  Tokens gerados    : ${totalTokens}`);
console.log(`  Iterações         : ${ITERACOES}`);
console.log('────────────────────────────────────────');
console.log(`  Tempo médio       : ${media.toFixed(3)} ms`);
console.log(`  Mediana (p50)     : ${p50.toFixed(3)} ms`);
console.log(`  Percentil 95      : ${p95.toFixed(3)} ms`);
console.log(`  Percentil 99      : ${p99.toFixed(3)} ms`);
console.log(`  Mínimo            : ${minimo.toFixed(3)} ms`);
console.log(`  Máximo            : ${maximo.toFixed(3)} ms`);
console.log('════════════════════════════════════════');
