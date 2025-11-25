
import { AnalisadorLexico } from './lexico.js';

import { AnalisadorSintatico } from './sintatico.js';

import { EventosService } from './eventosService.js';

import { Interpretador } from './analisador/Interpretador.js';

import { TranspiladorJavaScript } from './TranspiladorJS.js';

import { TranspiladorPython } from './TranspiladorPython.js';

import { TranspiladorC } from './TranspiladorC.js';

  

window.astGerado = null;

window.interpretadorAtual = null;

  

const eventosService = new EventosService((tipo, mensagem) => {

  const consoleDiv = document.getElementById('saidaConsole');

  

  if (tipo === "ESCREVER") {

    consoleDiv.innerHTML += mensagem;

  } else if (tipo === "ERRO") {

    console.error("ERRO NO EVENTO:", mensagem);

    consoleDiv.innerHTML += `<span style="color: red;">${mensagem}</span><br>`;

  } else if (tipo === "INPUT_SOLICITADO") {

    console.log("[main.js] Evento INPUT_SOLICITADO recebido. Abrindo prompt...");

    const userInput = prompt("Digite um valor:");

    console.log(`[main.js] Usuário digitou: '${userInput}'. Verificando interpretador...`);

    if (window.interpretadorAtual && typeof window.interpretadorAtual.resolverInput === 'function') {

      console.log("[main.js] Interpretador encontrado. Chamando resolverInput...");

      window.interpretadorAtual.resolverInput(userInput);

      console.log("[main.js] resolverInput chamado com sucesso.");

    } else {

      console.error("[main.js] ERRO: Nao foi possivel encontrar o interpretador ou a funcao resolverInput.");

    }

  }

});

  

const lexico = new AnalisadorLexico(eventosService);

const sintatico = new AnalisadorSintatico(eventosService);

  

window.interpretar = function interpretar() {

  window.astGerado = null;

  const editor = document.getElementById('codigoPortugol');

  const saida = document.getElementById('saida');

  const consoleDiv = document.getElementById('saidaConsole');

  

  saida.textContent = '';

  consoleDiv.innerHTML = '';

  

  try {

    const tokens = lexico.scanTokens(editor.value);

    const ast = sintatico.parse(tokens);

    if (!ast) {

        saida.textContent = 'Erro de sintaxe. Verifique o console de saida.';

        return;

    }

    window.astGerado = ast;

    saida.textContent = JSON.stringify(ast, null, 2);

  } catch (e) {

    saida.textContent = `Erro inesperado durante a analise: ${e.message}`;

  }

};

  

document.getElementById('interpretarBtn').addEventListener('click', () => {

  window.interpretar();

});

  

document.getElementById('executarBtn').addEventListener('click', async () => {

  if (!window.astGerado) {

    alert('AST não gerada! Primeiro clique em Interpretar.');

    return;

  }

  document.getElementById('saidaConsole').innerHTML = '';

  window.interpretadorAtual = new Interpretador(eventosService);

  try {

    console.log("[main.js] Iniciando a interpretação...");

    await window.interpretadorAtual.interpretar(window.astGerado);

    console.log("[main.js] Interpretação concluída.");

  } catch (e) {

      eventosService.notificar("ERRO", e.message);

  } finally {

      console.log("[main.js] Bloco finally: limpando interpretadorAtual.");

      window.interpretadorAtual = null;

  }

});

  

document.getElementById('transpilarBtn').addEventListener('click', () => {

  console.log("===== Botão Transpilar FOI CLICADO! =====");

  const painelSaidaJS = document.getElementById('saidaCodigoJS');

  painelSaidaJS.textContent = ''; // Limpa a saída anterior

  

  if (!window.astGerado) {

    alert('AST não gerada! Primeiro clique em Interpretar.');

    console.log("AST não encontrada. Abortando transpilação.");

    return;

  }

  

  try {

    console.log("Iniciando a transpilação...");

    const transpilador = new TranspiladorJavaScript();

    const codigoJS = transpilador.transpilar(window.astGerado);

  

    if (codigoJS) {

      painelSaidaJS.textContent = codigoJS;

      console.log("Transpilação concluída com sucesso.");

    } else {

      painelSaidaJS.textContent = "Transpilação resultou em código vazio. Verifique o console.";

      console.log("Transpilação retornou nulo ou vazio.");

    }

  } catch (e) {

    // Agora, se um erro acontecer, ele será exibido na tela!

    painelSaidaJS.textContent = `Erro durante a transpilação:\n${e.message}`;

    console.error(e); // Também mostra o erro completo no console

  }

});

  

document.getElementById('transpilarPythonBtn').addEventListener('click', () => {

  console.log("===== Botão Transpilar Python FOI CLICADO! =====");

  const painelSaidaPython = document.getElementById('saidaCodigoPython');

  painelSaidaPython.textContent = ''; // Limpa a saída anterior

  

  if (!window.astGerado) {

    alert('AST não gerada! Primeiro clique em Interpretar.');

    console.log("AST não encontrada. Abortando transpilação para Python.");

    return;

  }

  

  try {

    console.log("Iniciando a transpilação para Python...");

    const transpilador = new TranspiladorPython();

    const codigoPython = transpilador.transpilar(window.astGerado);

  

    if (codigoPython) {

      painelSaidaPython.textContent = codigoPython;

      console.log("Transpilação para Python concluída com sucesso.");

    } else {

      painelSaidaPython.textContent = "Transpilação para Python resultou em código vazio. Verifique o console.";

      console.log("Transpilação para Python retornou nulo ou vazio.");

    }

  } catch (e) {

    // Se um erro acontecer, ele será exibido na tela!

    painelSaidaPython.textContent = `Erro durante a transpilação para Python:\n${e.message}`;

    console.error(e); // Também mostra o erro completo no console

  }

});

  

document.getElementById('transpilarCBtn').addEventListener('click', () => {

  console.log("===== Botão Transpilar C FOI CLICADO! =====");

  const painelSaidaC = document.getElementById('saidaCodigoC');

  painelSaidaC.textContent = ''; // Limpa a saída anterior

  

  if (!window.astGerado) {

    alert('AST não gerada! Primeiro clique em Interpretar.');

    console.log("AST não encontrada. Abortando transpilação para C.");

    return;

  }

  

  try {

    console.log("Iniciando a transpilação para C...");

    const transpilador = new TranspiladorC();

    const codigoC = transpilador.transpilar(window.astGerado);

  

    if (codigoC) {

      painelSaidaC.textContent = codigoC;

      console.log("Transpilação para C concluída com sucesso.");

    } else {

      painelSaidaC.textContent = "Transpilação para C resultou em código vazio. Verifique o console.";

      console.log("Transpilação para C retornou nulo ou vazio.");

    }

  } catch (e) {

    // Se um erro acontecer, ele será exibido na tela!

    painelSaidaC.textContent = `Erro durante a transpilação para C:\n${e.message}`;

    console.error(e); // Também mostra o erro completo no console

 }

});