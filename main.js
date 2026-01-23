import { AnalisadorLexico } from './lexico.js';
import { AnalisadorSintatico } from './sintatico.js';
import { EventosService } from './eventosService.js';
import { Interpretador } from './analisador/Interpretador.js';
import { TranspiladorJavaScript } from './TranspiladorJS.js';
import { TranspiladorPython } from './TranspiladorPython.js';
import { TranspiladorC } from './TranspiladorC.js';
import { TranspiladorJava } from './TranspiladorJava.js'; 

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

// --- TRANSPILADOR JS ---
document.getElementById('transpilarBtn').addEventListener('click', () => {
  console.log("===== Botão Transpilar JS FOI CLICADO! =====");
  const painelSaidaJS = document.getElementById('saidaCodigoJS');
  painelSaidaJS.textContent = ''; 
  
  if (!window.astGerado) {
    alert('AST não gerada! Primeiro clique em Interpretar.');
    return;
  }
  
  try {
    const transpilador = new TranspiladorJavaScript();
    const codigoJS = transpilador.transpilar(window.astGerado);
    painelSaidaJS.textContent = codigoJS || "Código vazio.";
  } catch (e) {
    painelSaidaJS.textContent = `Erro:\n${e.message}`;
  }
});

// --- TRANSPILADOR PYTHON ---
document.getElementById('transpilarPythonBtn').addEventListener('click', () => {
  console.log("===== Botão Transpilar Python FOI CLICADO! =====");
  const painelSaidaPython = document.getElementById('saidaCodigoPython');
  painelSaidaPython.textContent = ''; 
  
  if (!window.astGerado) {
    alert('AST não gerada! Primeiro clique em Interpretar.');
    return;
  }
  
  try {
    const transpilador = new TranspiladorPython();
    const codigoPython = transpilador.transpilar(window.astGerado);
    painelSaidaPython.textContent = codigoPython || "Código vazio.";
  } catch (e) {
    painelSaidaPython.textContent = `Erro:\n${e.message}`;
  }
});

// --- TRANSPILADOR C ---
document.getElementById('transpilarCBtn').addEventListener('click', () => {
  console.log("===== Botão Transpilar C FOI CLICADO! =====");
  const painelSaidaC = document.getElementById('saidaCodigoC');
  painelSaidaC.textContent = ''; 
  
  if (!window.astGerado) {
    alert('AST não gerada! Primeiro clique em Interpretar.');
    return;
  }
  
  try {
    const transpilador = new TranspiladorC();
    const codigoC = transpilador.transpilar(window.astGerado);
    painelSaidaC.textContent = codigoC || "Código vazio.";
  } catch (e) {
    painelSaidaC.textContent = `Erro:\n${e.message}`;
  }
});

// --- TRANSPILADOR JAVA (NOVO) ---
document.getElementById('transpilarJavaBtn').addEventListener('click', () => {
  console.log("===== Botão Transpilar Java FOI CLICADO! =====");
  
  // Certifique-se de ter um <pre id="saidaCodigoJava"></pre> no seu HTML
  const painelSaidaJava = document.getElementById('saidaCodigoJava');
  
  if (painelSaidaJava) painelSaidaJava.textContent = ''; 
  
  if (!window.astGerado) {
    alert('AST não gerada! Primeiro clique em Interpretar.');
    return;
  }
  
  try {
    console.log("Iniciando a transpilação para Java...");
    const transpilador = new TranspiladorJava();
    const codigoJava = transpilador.transpilar(window.astGerado);
    
    if (painelSaidaJava) {
        painelSaidaJava.textContent = codigoJava || "Código vazio.";
    } else {
        console.log("Código Java Gerado:", codigoJava);
        alert("Código Java gerado (ver console). Adicione o elemento #saidaCodigoJava no HTML para ver aqui.");
    }
  } catch (e) {
    if (painelSaidaJava) painelSaidaJava.textContent = `Erro:\n${e.message}`;
    console.error(e);
  }
});