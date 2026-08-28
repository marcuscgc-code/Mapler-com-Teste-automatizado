# Plano de corte — TCC Mapler Web

Meta: reduzir o TCC de 88–89 páginas para 72–75 páginas.

Decisões travadas:

- O arquivo vivo é a versão sem Capítulo 6.
- O Capítulo 6 deve ser removido integralmente.
- O TCC final terá apenas cinco capítulos.
- Capítulo 3 = especificação dos requisitos.
- Capítulo 4 = validação/rastreabilidade dos requisitos.
- Não gerar DOCX ainda.
- Primeiro reescrever Capítulo 2.
- Não mexer nos Capítulos 1, 3, 4 e 5 nesta etapa.

Escopo técnico:

- Mapler Web é client-side.
- Não há backend.
- Não há banco de dados.
- Não há autenticação.
- Não há PWA completo.
- Não há Service Worker.
- Não há depuração passo a passo implementada.
- Ruby é placeholder/trabalho futuro.
- Transpiladores funcionais: C, Python, Java e JavaScript.
- CodeMirror usa modo Pascal.
- Entrada usa Promise/async-await no núcleo e window.prompt() na interface.

Cortes aprovados no Capítulo 2:

- Remover ou reduzir Quadro 2.
- Remover Quadro 3.
- Reduzir histórico do Mapler.
- Reduzir análise léxica e sintática.
- Reduzir AST.
- Fundir Interpreter, Expression Problem e Visitor.
- Reduzir V8/JIT para um parágrafo.
- Remover figura do V8.
- Remover figura genérica de Nystrom.
- Manter Quadro 1 compactado.
- Manter uma figura de pipeline.
- Manter uma figura de AST.
- Figura histórica do Mapler fica condicionada à confirmação da referência.
