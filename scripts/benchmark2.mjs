// =============================================================================
// benchmark2.mjs — Mapler Web | Bateria de Benchmarks por Etapa
// =============================================================================
// Mede separadamente: Análise Léxica | Análise Sintática | Interpretação |
//                     Transpilação (Python, C, Java, JavaScript)
// Cenários: Pequeno | Médio | Vetores | Matrizes | Laços Aninhados |
//           Módulo+Retorno | Recursivo
// Metodologia: 1.000 iterações com 50 warm-up por cenário/etapa
// SAÍDA JSON  : scripts/benchmark2_bruto.json  (tempos brutos + estatísticas)
// =============================================================================

import os   from 'os';
import fs   from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import { AnalisadorLexico }         from '../lexico.js';
import { AnalisadorSintatico }      from '../sintatico.js';
import { Interpretador }            from '../analisador/Interpretador.js';
import { EventosService }           from '../eventosService.js';
import { TranspiladorPython }       from '../TranspiladorPython.js';
import { TranspiladorC }            from '../TranspiladorC.js';
import { TranspiladorJava }         from '../TranspiladorJava.js';
import { TranspiladorJavaScript }   from '../TranspiladorJS.js';

// ─────────────────────────────────────────────────────────────────────────────
// CENÁRIOS DE TESTE
// ─────────────────────────────────────────────────────────────────────────────

const CENARIOS = {

  pequeno: {
    nome: 'Pequeno (≈18 linhas)',
    codigo: `
variaveis
  a, b, resultado: inteiro;
  nome: cadeia;
inicio
  a <- 10;
  b <- 25;
  resultado <- a + b * 2;
  nome <- "Mapler";
  se resultado > 50 entao
    escrever "Grande: ", resultado;
  senao
    escrever "Pequeno: ", resultado;
  fim se;
  escrever nome, " ok.";
fim.
`
  },

  medio: {
    nome: 'Médio (≈88 linhas)',
    codigo: `
variaveis
  notas: vetor[10] de real;
  i, j: inteiro;
  soma, media, maior, menor: real;
  passou: logico;
  calcularMedia: modulo;
  bubbleSort: modulo;
  verificarAprovacao: modulo;
inicio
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
  para i de 0 ate 9 faca
    escrever notas[i];
  fim para;
  escrever "Media:", media;
  se passou entao
    escrever "Aprovado.";
  senao
    escrever "Reprovado.";
  fim se;
fim.
modulo bubbleSort
variaveis
  temp: real;
inicio
  para i de 0 ate 8 faca
    para j de 0 ate 7 faca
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
`
  },

  vetores: {
    nome: 'Vetores 1D (≈30 linhas)',
    codigo: `
variaveis
  v: vetor[8] de inteiro;
  i, soma, max: inteiro;
inicio
  v[0] <- 12;
  v[1] <- 5;
  v[2] <- 33;
  v[3] <- 7;
  v[4] <- 21;
  v[5] <- 44;
  v[6] <- 2;
  v[7] <- 18;
  soma <- 0;
  max <- v[0];
  para i de 0 ate 7 faca
    soma <- soma + v[i];
    se v[i] > max entao
      max <- v[i];
    fim se;
  fim para;
  escrever "Soma:", soma;
  escrever "Max:", max;
fim.
`
  },

  matrizes: {
    nome: 'Matrizes 2D (≈35 linhas)',
    codigo: `
variaveis
  m: vetor[4][4] de inteiro;
  i, j, soma: inteiro;
inicio
  para i de 0 ate 3 faca
    para j de 0 ate 3 faca
      m[i][j] <- i * 4 + j + 1;
    fim para;
  fim para;
  soma <- 0;
  para i de 0 ate 3 faca
    soma <- soma + m[i][i];
  fim para;
  escrever "Diagonal:", soma;
  para i de 0 ate 3 faca
    escrever m[i][0], " ", m[i][1], " ", m[i][2], " ", m[i][3];
  fim para;
fim.
`
  },

  lacos_aninhados: {
    nome: 'Laços Aninhados (≈25 linhas)',
    codigo: `
variaveis
  i, j, cont: inteiro;
inicio
  cont <- 0;
  para i de 1 ate 5 faca
    para j de 1 ate 5 faca
      se i * j > 10 entao
        cont <- cont + 1;
      fim se;
    fim para;
  fim para;
  escrever "Pares > 10:", cont;
  i <- 1;
  enquanto i <= 3 faca
    j <- 1;
    repita
      escrever i * j;
      j <- j + 1;
    ate j > 3;
    i <- i + 1;
  fim enquanto;
fim.
`
  },

  modulo_retorno: {
    nome: 'Módulo + Retorno (≈35 linhas)',
    codigo: `
variaveis
  r1, r2, r3: inteiro;
  potencia: modulo;
  mdc: modulo;
inicio
  r1 <- potencia(2, 8);
  r2 <- potencia(3, 4);
  r3 <- mdc(48, 18);
  escrever r1;
  escrever r2;
  escrever r3;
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
modulo mdc(a: inteiro, b: inteiro)
variaveis
  temp: inteiro;
inicio
  enquanto b <> 0 faca
    temp <- b;
    b <- a % b;
    a <- temp;
  fim enquanto;
  retorne a;
fim modulo;
`
  },

  recursivo: {
    nome: 'Recursivo — Fib(10) (≈25 linhas)',
    codigo: `
variaveis
  resultado: inteiro;
  fibonacci: modulo;
inicio
  resultado <- fibonacci(10);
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
`
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// INFRAESTRUTURA DE MEDIÇÃO
// ─────────────────────────────────────────────────────────────────────────────

const ITERACOES  = 1000;
const WARMUP     = 50;

/** EventosService completamente silencioso — sem prompt(), sem console */
const eventosMock = new EventosService(() => {});

function estatisticas(tempos) {
  const s = [...tempos].sort((a, b) => a - b);
  const n = s.length;
  const soma = s.reduce((acc, t) => acc + t, 0);
  const media = soma / n;
  const variancia = s.reduce((acc, t) => acc + (t - media) ** 2, 0) / n;
  return {
    media,
    mediana: s[Math.floor(n * 0.50)],
    p95:     s[Math.floor(n * 0.95)],
    p99:     s[Math.floor(n * 0.99)],
    min:     s[0],
    max:     s[n - 1],
    desvio:  Math.sqrt(variancia),
  };
}

/** Mede synchronously uma função síncrona f() — retorna stats + array bruto */
function medirSync(f, warmup = WARMUP, iter = ITERACOES) {
  for (let i = 0; i < warmup; i++) f();
  const bruto = [];
  for (let i = 0; i < iter; i++) {
    const t0 = performance.now();
    f();
    bruto.push(performance.now() - t0);
  }
  return { stats: estatisticas(bruto), bruto };
}

/** Mede async uma função assíncrona f() — retorna stats + array bruto */
async function medirAsync(f, warmup = WARMUP, iter = ITERACOES) {
  for (let i = 0; i < warmup; i++) await f();
  const bruto = [];
  for (let i = 0; i < iter; i++) {
    const t0 = performance.now();
    await f();
    bruto.push(performance.now() - t0);
  }
  return { stats: estatisticas(bruto), bruto };
}

// ─────────────────────────────────────────────────────────────────────────────
// NÚCLEO DO BENCHMARK
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Executa todas as etapas para um cenário e retorna os resultados.
 * A interpretação usa um Interpretador com resolverInput pré-resolvido,
 * portanto nunca chama prompt().
 */
async function benchmarkCenario(cenario) {
  const { codigo, nome } = cenario;

  // ── Pré-computa tokens e AST reutilizáveis ───────────────────────────────
  const lexico    = new AnalisadorLexico(eventosMock);
  const sintatico = new AnalisadorSintatico(eventosMock);
  const tokens    = lexico.scanTokens(codigo);
  const ast       = sintatico.parse(tokens);
  const numLinhas = codigo.trim().split('\n').length;
  const numTokens = tokens.length;

  // ── 1. ANÁLISE LÉXICA ────────────────────────────────────────────────────
  const rLexico = medirSync(() => {
    const l = new AnalisadorLexico(eventosMock);
    l.scanTokens(codigo);
  });

  // ── 2. ANÁLISE SINTÁTICA ─────────────────────────────────────────────────
  const rSintatico = medirSync(() => {
    const s = new AnalisadorSintatico(eventosMock);
    s.parse(tokens);  // tokens pré-calculados; só mede o parsing
  });

  // ── 3. INTERPRETAÇÃO (mock sem prompt) ───────────────────────────────────
  const rInterp = await medirAsync(async () => {
    const interp = new Interpretador(eventosMock);
    await interp.interpretar(ast);
  });

  // ── 4. TRANSPILAÇÃO ──────────────────────────────────────────────────────
  const rPython = medirSync(() => new TranspiladorPython().transpilar(ast));
  const rC      = medirSync(() => new TranspiladorC().transpilar(ast));
  const rJava   = medirSync(() => new TranspiladorJava().transpilar(ast));
  const rJS     = medirSync(() => new TranspiladorJavaScript().transpilar(ast));

  return {
    nome, numLinhas, numTokens,
    lexico:    rLexico.stats,
    sintatico: rSintatico.stats,
    interp:    rInterp.stats,
    python:    rPython.stats,
    c:         rC.stats,
    java:      rJava.stats,
    js:        rJS.stats,
    // arrays brutos (1000 medições cada)
    bruto: {
      lexico:    rLexico.bruto,
      sintatico: rSintatico.bruto,
      interp:    rInterp.bruto,
      python:    rPython.bruto,
      c:         rC.bruto,
      java:      rJava.bruto,
      js:        rJS.bruto,
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// FORMATAÇÃO DE SAÍDA
// ─────────────────────────────────────────────────────────────────────────────

const f = (n) => n.toFixed(4).padStart(8);

function imprimirBlocoEtapa(titulo, stats) {
  console.log(`\n  ┌─ ${titulo}`);
  console.log(`  │  Média   : ${f(stats.media)} ms`);
  console.log(`  │  Mediana : ${f(stats.mediana)} ms`);
  console.log(`  │  Desvio  : ${f(stats.desvio)} ms`);
  console.log(`  │  P95     : ${f(stats.p95)} ms`);
  console.log(`  │  P99     : ${f(stats.p99)} ms`);
  console.log(`  │  Mín     : ${f(stats.min)} ms`);
  console.log(`  └─ Máx     : ${f(stats.max)} ms`);
}

function imprimirCenario(r) {
  const sep = '═'.repeat(60);
  console.log(`\n${sep}`);
  console.log(`  CENÁRIO: ${r.nome}`);
  console.log(`  Linhas: ${r.numLinhas}  |  Tokens: ${r.numTokens}  |  Iterações: ${ITERACOES}`);
  console.log(sep);
  imprimirBlocoEtapa('Análise Léxica   (scanTokens)',       r.lexico);
  imprimirBlocoEtapa('Análise Sintática (parse → AST)',     r.sintatico);
  imprimirBlocoEtapa('Interpretação    (interpretar)',      r.interp);
  imprimirBlocoEtapa('Transpilação → Python',              r.python);
  imprimirBlocoEtapa('Transpilação → C',                   r.c);
  imprimirBlocoEtapa('Transpilação → Java',                r.java);
  imprimirBlocoEtapa('Transpilação → JavaScript',          r.js);
}

// ─────────────────────────────────────────────────────────────────────────────
// TABELA RESUMO PARA O TCC (formato Markdown)
// ─────────────────────────────────────────────────────────────────────────────

function imprimirTabelaMarkdown(resultados) {
  console.log('\n\n' + '═'.repeat(60));
  console.log('  TABELA RESUMO — PRONTA PARA O TCC (Markdown)');
  console.log('═'.repeat(60));

  const etapas = [
    { chave: 'lexico',    label: 'Léxico' },
    { chave: 'sintatico', label: 'Sintático' },
    { chave: 'interp',    label: 'Interpretação' },
    { chave: 'python',    label: 'Transpil. Python' },
    { chave: 'c',         label: 'Transpil. C' },
    { chave: 'java',      label: 'Transpil. Java' },
    { chave: 'js',        label: 'Transpil. JS' },
  ];

  for (const etapa of etapas) {
    console.log(`\n### ${etapa.label}\n`);
    console.log('| Cenário | Linhas | Tokens | Média (ms) | Mediana (ms) | Desvio (ms) | P95 (ms) | P99 (ms) | Mín (ms) | Máx (ms) |');
    console.log('|---|---|---|---|---|---|---|---|---|---|');
    for (const r of resultados) {
      const s = r[etapa.chave];
      console.log(
        `| ${r.nome} | ${r.numLinhas} | ${r.numTokens} | ` +
        `${s.media.toFixed(4)} | ${s.mediana.toFixed(4)} | ${s.desvio.toFixed(4)} | ` +
        `${s.p95.toFixed(4)} | ${s.p99.toFixed(4)} | ` +
        `${s.min.toFixed(4)} | ${s.max.toFixed(4)} |`
      );
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AMBIENTE DE EXECUÇÃO
// ─────────────────────────────────────────────────────────────────────────────

function imprimirAmbiente() {
  const mem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(1);
  console.log('\n' + '═'.repeat(60));
  console.log('  AMBIENTE DE EXECUÇÃO');
  console.log('═'.repeat(60));
  console.log(`  Motor         : Node.js ${process.version} (V8 ${process.versions.v8})`);
  console.log(`  Sistema Op.   : ${os.type()} ${os.release()} (${os.arch()})`);
  console.log(`  CPU           : ${os.cpus()[0].model} × ${os.cpus().length} núcleos`);
  console.log(`  RAM Total     : ${mem} GB`);
  console.log(`  Plataforma    : ${process.platform}`);
  console.log(`  Iterações     : ${ITERACOES} (+ ${WARMUP} warm-up por etapa/cenário)`);
  console.log(`  Data/Hora     : ${new Date().toLocaleString('pt-BR')}`);
  console.log('═'.repeat(60));
}

// ─────────────────────────────────────────────────────────────────────────────
// LIMITAÇÕES METODOLÓGICAS
// ─────────────────────────────────────────────────────────────────────────────

function imprimirLimitacoes() {
  console.log('\n' + '═'.repeat(60));
  console.log('  LIMITAÇÕES METODOLÓGICAS');
  console.log('═'.repeat(60));
  console.log(`
  1. Motor diferente do ambiente-alvo: Este benchmark executa no
     Node.js (V8 em modo servidor). O Mapler Web opera no V8
     embutido no navegador, sujeito a throttling de aba, garbage
     collector concorrente e restrições de segurança (CSP).
     Tempos reais no browser podem ser 10–30% maiores.

  2. Ausência de pressão de memória: Em produção, o GC do browser
     pode pausar a execução (GC pauses). O benchmark não simula
     isso; os tempos medidos são de "melhor caso" para GC.

  3. Cenário de interpretação sem entrada (ler): Para evitar o
     prompt() bloqueante, os programas benchmark não contêm o
     comando ler. Programas reais com múltiplos ler adicionam
     latência de I/O assíncrona não medida aqui.

  4. Programa recursivo limitado: fibonacci(10) gera 177 chamadas
     recursivas. Valores maiores (ex: fib(20) = 21.891 chamadas)
     aumentariam o tempo de interpretação significativamente.

  5. JIT do V8: As 50 iterações de warm-up ativam a compilação
     JIT (TurboFan), tornando os resultados mais próximos do
     throughput de pico. Em primeira execução real (cold start),
     os tempos podem ser 2–5× maiores.

  6. Isolamento de etapas: O tempo de "Análise Sintática" usa
     tokens pré-computados. O tempo de "Interpretação" usa AST
     pré-computada. Isso isola cada etapa, mas o tempo total real
     é a soma das etapas — não deve ser comparado com o benchmark
     combinado anterior (benchmark.mjs), que media o pipeline
     léxico+sintático em conjunto.

  7. Transpiladores não têm overhead de I/O: A saída é descartada
     (não impressa), evitando que o tempo de escrita no terminal
     contamine a medição da lógica de transpilação.
`);
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  imprimirAmbiente();

  console.log('\n  Iniciando bateria de benchmarks...');
  console.log('  (50 warm-up + 1.000 iterações por etapa × 7 cenários × 7 etapas)\n');

  const resultados = [];
  const nomesOrdem = ['pequeno','medio','vetores','matrizes','lacos_aninhados','modulo_retorno','recursivo'];

  for (const chave of nomesOrdem) {
    const cenario = CENARIOS[chave];
    process.stdout.write(`  ► ${cenario.nome.padEnd(35)} ...`);
    const r = await benchmarkCenario(cenario);
    resultados.push(r);
    process.stdout.write(' ✓\n');
  }

  // ── Resultados detalhados ─────────────────────────────────────────────────
  for (const r of resultados) {
    imprimirCenario(r);
  }

  // ── Tabela Markdown para o TCC ───────────────────────────────────────────
  imprimirTabelaMarkdown(resultados);

  // ── Persistência dos dados brutos em JSON ────────────────────────────────
  const saida = {
    meta: {
      geradoEm:   new Date().toISOString(),
      nodeVersion: process.version,
      v8Version:   process.versions.v8,
      plataforma:  process.platform,
      cpu:         os.cpus()[0].model,
      nucleos:     os.cpus().length,
      ramGB:       (os.totalmem() / 1024 / 1024 / 1024).toFixed(2),
      iteracoes:   ITERACOES,
      warmup:      WARMUP,
    },
    resultados: resultados.map(r => ({
      cenario:   r.nome,
      numLinhas: r.numLinhas,
      numTokens: r.numTokens,
      etapas: {
        lexico:    { stats: r.lexico,    bruto: r.bruto.lexico    },
        sintatico: { stats: r.sintatico, bruto: r.bruto.sintatico },
        interp:    { stats: r.interp,    bruto: r.bruto.interp    },
        python:    { stats: r.python,    bruto: r.bruto.python    },
        c:         { stats: r.c,         bruto: r.bruto.c         },
        java:      { stats: r.java,      bruto: r.bruto.java      },
        js:        { stats: r.js,        bruto: r.bruto.js        },
      },
    })),
  };

  const arquivoSaida = path.join(__dirname, 'benchmark2_bruto.json');
  fs.writeFileSync(arquivoSaida, JSON.stringify(saida, null, 2), 'utf-8');
  console.log(`\n  ✅ Dados brutos salvos em: ${arquivoSaida}`);
  console.log(`     (${resultados.length} cenários × 7 etapas × ${ITERACOES} medições = ${
    resultados.length * 7 * ITERACOES
  } valores)`);

  // ── Limitações ───────────────────────────────────────────────────────────
  imprimirLimitacoes();
}

main().catch(console.error);
