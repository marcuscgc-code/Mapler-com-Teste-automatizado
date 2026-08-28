import { AnalisadorLexico } from './lexico.js';
import { AnalisadorSintatico } from './sintatico.js';
import { EventosService } from './eventosService.js';
import { Interpretador } from './analisador/Interpretador.js';
import { TranspiladorJavaScript } from './TranspiladorJS.js';
import { TranspiladorPython } from './TranspiladorPython.js';
import { TranspiladorC } from './TranspiladorC.js';
import { TranspiladorJava } from './TranspiladorJava.js'; 

window.interpretadorAtual = null;

const state = {
  astGenerated: false,
  selectedLanguage: null,
  convertedCode: null,
  ast: null
};

// Correção B6 (auditoria pré-deploy): invalida a AST/código convertido
// sempre que o texto do editor muda, para que "Executar"/"Transpilar"
// nunca ajam sobre uma versão antiga do código.
function invalidarAstAoEditar() {
  state.ast = null;
  state.astGenerated = false;
  state.selectedLanguage = null;
  state.convertedCode = null;
}

// Autocomplete de palavras-chave (etapa 2, risco baixo): lista estática
// espelhando lexico.js:AnalisadorLexico.keywords. Não inclui '..' (não é
// uma palavra, é o operador de intervalo). Não deriva do lexer em tempo
// de execução — se o lexer ganhar novas palavras-chave no futuro, esta
// lista precisa ser atualizada manualmente.
const MAPLER_PALAVRAS_CHAVE = [
  'e', 'ou', 'nao', 'verdadeiro', 'falso', 'se', 'entao', 'caso', 'senao',
  'faca', 'enquanto', 'repita', 'para', 'de', 'ate', 'passo', 'escrever',
  'ler', 'retorne', 'variaveis', 'inicio', 'fim', 'inteiro', 'real',
  'logico', 'cadeia', 'caractere', 'modulo', 'vetor'
];

function hintMapler(cm) {
  const cursor = cm.getCursor();
  const linhaAteCursor = cm.getLine(cursor.line).slice(0, cursor.ch);
  const prefixo = (linhaAteCursor.match(/[a-zA-Z]*$/) || [''])[0];
  const inicioPrefixo = cursor.ch - prefixo.length;
  // Comparação case-sensitive de propósito: as palavras-chave do Mapler
  // só existem em minúsculas no lexer real (lexico.js compara o texto
  // exato contra o mapa de keywords).
  const sugestoes = MAPLER_PALAVRAS_CHAVE.filter((p) => p.indexOf(prefixo) === 0);
  return {
    list: sugestoes,
    from: window.CodeMirror.Pos(cursor.line, inicioPrefixo),
    to: cursor
  };
}

// Salvaguarda: só chama showHint se o addon show-hint realmente carregou
// (ex.: CDN indisponível). Sem isso, o editor continua funcionando
// normalmente, só sem autocomplete.
function mostrarAutocompleteMapler(cm) {
  if (!window.CodeMirror || typeof window.CodeMirror.showHint !== 'function') return;
  window.CodeMirror.showHint(cm, hintMapler, { completeSingle: false });
}

const ui = {
  editor: document.getElementById('codigoPortugol'),
  console: document.getElementById('saidaConsole'),
  outputPanel: document.getElementById('outputPanel'),
  outputPanelTitle: document.getElementById('outputPanelTitle'),
  displayOutput: document.getElementById('displayOutput'),
  outputCodeEditor: document.getElementById('outputCodeEditor'),
  editorGrid: document.querySelector('.editor-grid'),
  interpretarBtn: document.getElementById('interpretarBtn'),
  executarBtn: document.getElementById('executarBtn'),
  transpilarBtn: document.getElementById('transpilarBtn'),
  transpilarPythonBtn: document.getElementById('transpilarPythonBtn'),
  transpilarCBtn: document.getElementById('transpilarCBtn'),
  transpilarRubyBtn: document.getElementById('transpilarRubyBtn'),
  transpilarJavaBtn: document.getElementById('transpilarJavaBtn'),
  limparConsoleBtn: document.getElementById('limparConsoleBtn'),
  saida: document.getElementById('saida'),
  saidaCodigoJS: document.getElementById('saidaCodigoJS'),
  saidaCodigoPython: document.getElementById('saidaCodigoPython'),
  saidaCodigoC: document.getElementById('saidaCodigoC'),
  saidaCodigoJava: document.getElementById('saidaCodigoJava')
};

let editorInstance = null;
let outputEditorInstance = null;
const TERMINAL_MAX_LINES = 100;

const languagePresentation = {
  python: { mode: 'python', bodyClass: 'lang-theme-python', panelTitle: 'Python' },
  javascript: { mode: 'javascript', bodyClass: 'lang-theme-javascript', panelTitle: 'JavaScript' },
  c: { mode: 'text/x-csrc', bodyClass: 'lang-theme-c', panelTitle: 'C' },
  ruby: { mode: 'ruby', bodyClass: 'lang-theme-ruby', panelTitle: 'Ruby' },
  java: { mode: 'text/x-java', bodyClass: 'lang-theme-javascript', panelTitle: 'Java' }
};

class Terminal {
  constructor(container, maxLines = TERMINAL_MAX_LINES) {
    this.container = container;
    this.maxLines = maxLines;
    this.lines = [];
    this.cursorEl = null;
    this.prompt = {
      user: 'marcus',
      host: 'mapler',
      platform: 'MINGW64',
      path: '~/Mapler',
      branch: '(main)'
    };
  }

  clear() {
    this.lines = [];
    this.render();
  }

  log(message, type = 'info') {
    this.lines.push({ message, type, showPrompt: true });
    if (this.lines.length > this.maxLines) {
      this.lines = this.lines.slice(-this.maxLines);
    }
    this.render();
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = '';

    this.lines.forEach((line) => {
      const lineEl = document.createElement('div');
      lineEl.className = 'terminal-line';

      if (line.showPrompt) {
        const promptEl = document.createElement('span');
        promptEl.className = 'terminal-prompt';
        promptEl.innerHTML = `<span class="terminal-user">${this.prompt.user}</span>@<span class="terminal-host">${this.prompt.host}</span> <span class="terminal-mingw">${this.prompt.platform}</span> <span class="terminal-path">${this.prompt.path}</span> <span class="terminal-branch">${this.prompt.branch}</span>`;
        lineEl.appendChild(promptEl);

        const symbolEl = document.createElement('span');
        symbolEl.className = 'terminal-symbol';
        symbolEl.textContent = '$';
        lineEl.appendChild(symbolEl);
      }

      const messageEl = document.createElement('span');
      messageEl.className = `terminal-message-${line.type}`;
      messageEl.textContent = line.message;
      lineEl.appendChild(messageEl);
      this.container.appendChild(lineEl);
    });

    this.cursorEl = document.createElement('span');
    this.cursorEl.className = 'terminal-cursor';
    this.container.appendChild(this.cursorEl);
    this.container.scrollTop = this.container.scrollHeight;
  }
}

const terminal = new Terminal(ui.console);

const eventosService = new EventosService((tipo, dados) => {
  if (tipo === "ESCREVER") {
    terminal.log(String(dados), 'info');
  } else if (tipo === "ERRO") {
    let textoErro = dados;
    let prefixo = "";

    if (typeof dados === 'object' && dados !== null) {
        textoErro = dados.mensagem || JSON.stringify(dados);
        if (dados.linha) prefixo = `[Linha ${dados.linha}] `;
    }

    terminal.log(`Erro: ${prefixo}${textoErro}`, 'error');
  } else if (tipo === "INPUT_SOLICITADO") {
    terminal.log('Aguardando entrada do usuário...', 'info');
    setTimeout(() => {
        const userInput = prompt("Digite um valor:");
        terminal.log(`Entrada recebida: "${userInput}"`, 'success');
        
        if (window.interpretadorAtual && typeof window.interpretadorAtual.resolverInput === 'function') {
           window.interpretadorAtual.resolverInput(userInput);
        }
    }, 50);
  } else if (tipo === "INTERPRETACAO_CONCLUIDA") {
      terminal.log('Execução finalizada.', 'success');
  }
});

const lexico = new AnalisadorLexico(eventosService);
const sintatico = new AnalisadorSintatico(eventosService);

function initializeEditor() {
  // Salvaguarda: invalida o estado também na textarea crua, caso o
  // CodeMirror não carregue (getEditorCode() cai para ui.editor.value).
  if (ui.editor) {
    ui.editor.addEventListener('input', invalidarAstAoEditar);
  }

  if (!window.CodeMirror || !ui.editor) return;

  editorInstance = window.CodeMirror.fromTextArea(ui.editor, {
    mode: 'text/x-pascal',
    theme: 'material-darker',
    lineNumbers: true,
    indentUnit: 2,
    tabSize: 2,
    lineWrapping: true,
    scrollbarStyle: 'native',
    // Etapa 1 (melhorias de editor, risco mínimo): addons oficiais do
    // CodeMirror 5.65.16, carregados em novoDeing.html.
    matchBrackets: true,
    autoCloseBrackets: true,
    // Etapa 2: Ctrl+Espaço aciona o autocomplete manualmente, mesmo com
    // 0 ou 1 letra digitada (sem o mínimo de 2 exigido no gatilho automático).
    extraKeys: {
      'Ctrl-Space': function (cm) {
        mostrarAutocompleteMapler(cm);
      }
    }
  });

  // Correção B6: qualquer edição no código após a AST já ter sido
  // gerada invalida o estado, forçando nova análise antes de
  // Executar/Transpilar novamente.
  editorInstance.on('change', invalidarAstAoEditar);

  // Etapa 2: autocomplete automático, só dispara com 2+ letras digitadas
  // em sequência real do usuário (nunca para colagem, undo/redo, inserção
  // da própria sugestão, ou qualquer alteração programática).
  editorInstance.on('inputRead', function (cm, mudanca) {
    if (!mudanca || mudanca.origin !== '+input') return;
    if (!mudanca.text || mudanca.text.length !== 1) return;

    const caractereDigitado = mudanca.text[0];
    if (!/^[a-zA-Z]$/.test(caractereDigitado)) return;

    const cursor = cm.getCursor();
    const linhaAteCursor = cm.getLine(cursor.line).slice(0, cursor.ch);
    const prefixoAtual = (linhaAteCursor.match(/[a-zA-Z]*$/) || [''])[0];
    if (prefixoAtual.length < 2) return;

    mostrarAutocompleteMapler(cm);
  });
}

function initializeOutputEditor() {
  if (!window.CodeMirror || !ui.outputCodeEditor) return;

  outputEditorInstance = window.CodeMirror.fromTextArea(ui.outputCodeEditor, {
    mode: 'python',
    theme: 'material-darker',
    lineNumbers: true,
    readOnly: true,
    indentUnit: 2,
    tabSize: 2,
    lineWrapping: true,
    scrollbarStyle: 'native'
  });
}

function getEditorCode() {
  return editorInstance ? editorInstance.getValue() : ui.editor.value;
}

function appendTerminal(message, type = 'info') {
  terminal.log(message, type);
}

function clearTerminal() {
  terminal.clear();
}

function setActiveTool(activeId) {
  document.querySelectorAll('.icon-btn').forEach((button) => {
    button.classList.toggle('is-active', button.id === activeId);
  });
}

function applyLanguageTheme(language) {
  const allThemeClasses = ['lang-theme-python', 'lang-theme-javascript', 'lang-theme-c', 'lang-theme-ruby'];
  document.body.classList.remove(...allThemeClasses);

  const presentation = languagePresentation[language];
  if (presentation?.bodyClass) {
    document.body.classList.add(presentation.bodyClass);
  }

  if (outputEditorInstance && presentation?.mode) {
    outputEditorInstance.setOption('mode', presentation.mode);
  }
}

function openOutputPanel(language, code) {
  const presentation = languagePresentation[language] || { panelTitle: language };
  ui.outputPanel.classList.add('is-visible');
  ui.editorGrid.classList.add('has-output');
  ui.outputPanelTitle.textContent = presentation.panelTitle.toUpperCase();
  ui.displayOutput.textContent = code || '// Nenhum código gerado.';
  if (outputEditorInstance) {
    outputEditorInstance.setValue(code || '// Nenhum código gerado.');
    outputEditorInstance.refresh();
  }
  applyLanguageTheme(language);
}

function closeOutputPanel() {
  ui.outputPanel.classList.remove('is-visible');
  ui.editorGrid.classList.remove('has-output');
  ui.outputPanelTitle.textContent = 'Saída';
  ui.displayOutput.textContent = '// O resultado aparecerá aqui...';
  if (outputEditorInstance) {
    outputEditorInstance.setValue('// O resultado aparecerá aqui...');
  }
}

function parsePortugol() {
  state.ast = null;
  state.astGenerated = false;
  state.selectedLanguage = null;
  state.convertedCode = null;
  closeOutputPanel();

  const codigoFonte = getEditorCode();
  try {
    const tokens = lexico.scanTokens(codigoFonte);
    const ast = sintatico.parse(tokens);
    
    if (!ast) {
      return null;
    }
    
    state.ast = ast;
    state.astGenerated = true;
    return ast;
  } catch (e) {
    appendTerminal(`Erro crítico: ${e.message}`, 'error');
    return null;
  }
}

function convertFromAST(language) {
  if (!state.astGenerated || !state.ast) {
    appendTerminal('Interprete o código antes de converter.', 'info');
    return null;
  }

  try {
    let code = '';
    if (language === 'javascript') {
      code = new TranspiladorJavaScript().transpilar(state.ast);
      ui.saidaCodigoJS.textContent = code || '';
    } else if (language === 'python') {
      code = new TranspiladorPython().transpilar(state.ast);
      ui.saidaCodigoPython.textContent = code || '';
    } else if (language === 'c') {
      code = new TranspiladorC().transpilar(state.ast);
      ui.saidaCodigoC.textContent = code || '';
    } else if (language === 'ruby') {
      code = "# Transpilador Ruby ainda não implementado.\n# Interprete e utilize Python, JavaScript ou C.";
    } else if (language === 'java') {
      code = new TranspiladorJava().transpilar(state.ast);
      ui.saidaCodigoJava.textContent = code || '';
    } else {
      throw new Error(`Linguagem não suportada: ${language}`);
    }

    state.selectedLanguage = language;
    state.convertedCode = code || 'Código vazio.';
    return state.convertedCode;
  } catch (e) {
    appendTerminal(`Erro na conversão: ${e.message}`, 'error');
    return null;
  }
}

async function executeFromAST() {
  if (!state.astGenerated || !state.ast) {
    appendTerminal('Interprete o código antes de executar.', 'info');
    return;
  }

  window.interpretadorAtual = new Interpretador(eventosService);
  try {
    await window.interpretadorAtual.interpretar(state.ast);
    eventosService.notificar("INTERPRETACAO_CONCLUIDA", "Sucesso");
  } catch (e) {
    // Correção C1 (auditoria pré-deploy): evita duplicar na interface um
    // erro que o próprio Interpretador já notificou e já registrou no
    // console (ver analisador/Interpretador.js:erro). Só notifica aqui
    // o que chegar sem essa marca — rede de segurança para um erro
    // inesperado que não tenha passado por lá.
    if (!(e && e.jaNotificado)) {
      console.error("Execução interrompida (erro não notificado):", e);
      eventosService.notificar("ERRO", (e && e.message) ? e.message : e);
    }
  } finally {
    window.interpretadorAtual = null;
  }
}

window.parsePortugol = parsePortugol;
window.convertFromAST = convertFromAST;
window.interpretar = parsePortugol;

ui.interpretarBtn.addEventListener('click', () => {
  clearTerminal();
  appendTerminal('Interpretando código...', 'info');
  const ast = parsePortugol();
  setActiveTool('interpretarBtn');
  if (ast) {
    appendTerminal('AST gerado com sucesso.', 'success');
  }
});

ui.executarBtn.addEventListener('click', async () => {
  setActiveTool('executarBtn');
  appendTerminal('Executando código interpretado...', 'info');
  await executeFromAST();
});

function bindLanguageButton(button, language, label) {
  button.addEventListener('click', () => {
    appendTerminal(`Convertendo para ${label}...`, 'info');
    const code = convertFromAST(language);
    setActiveTool(button.id);
    if (code === null) return;

    openOutputPanel(language, code);
    if (language === 'ruby') {
      appendTerminal('Ruby selecionado. Conversor completo ainda não está disponível.', 'info');
    } else {
      appendTerminal(`Conversão concluída para ${label}.`, 'success');
    }
  });
}

bindLanguageButton(ui.transpilarBtn, 'javascript', 'JavaScript');
bindLanguageButton(ui.transpilarPythonBtn, 'python', 'Python');
bindLanguageButton(ui.transpilarCBtn, 'c', 'C');
bindLanguageButton(ui.transpilarRubyBtn, 'ruby', 'Ruby');
bindLanguageButton(ui.transpilarJavaBtn, 'java', 'Java');

ui.limparConsoleBtn.addEventListener('click', () => {
  clearTerminal();
  setActiveTool('limparConsoleBtn');
});

if (ui.saida) ui.saida.textContent = '';
if (ui.saidaCodigoJS) ui.saidaCodigoJS.textContent = '';
if (ui.saidaCodigoPython) ui.saidaCodigoPython.textContent = '';
if (ui.saidaCodigoC) ui.saidaCodigoC.textContent = '';
if (ui.saidaCodigoJava) ui.saidaCodigoJava.textContent = '';

initializeEditor();
initializeOutputEditor();

clearTerminal();
appendTerminal('Terminal inicializado.', 'info');