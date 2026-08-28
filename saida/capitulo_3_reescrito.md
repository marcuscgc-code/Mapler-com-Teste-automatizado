# 3. METODOLOGIA

Este capítulo apresenta os procedimentos metodológicos adotados no desenvolvimento do Mapler Web, articulando a fundamentação teórica do Capítulo 2 com o processo prático de construção de uma ferramenta Web client-side voltada à escrita, interpretação e transpilação de algoritmos em Portugol.

A Figura X — Procedimentos metodológicos no desenvolvimento do Mapler Web.
Fonte: Autor (2026).


## 3.1 Caracterização da pesquisa

Quanto à natureza, esta pesquisa classifica-se como aplicada, pois busca gerar conhecimentos voltados à solução de um problema concreto (GIL, 2010): a dependência de instalação e configuração de ambientes locais para uso de ferramentas educacionais de Portugol. Quanto aos objetivos, possui caráter exploratório e descritivo. O caráter exploratório está presente na investigação da viabilidade de adaptar um interpretador desktop a uma arquitetura Web client-side; o descritivo, na apresentação da arquitetura, dos módulos, dos requisitos e dos critérios de validação (PRODANOV; FREITAS, 2013).

Quanto aos procedimentos técnicos, o trabalho utilizou pesquisa bibliográfica, análise documental, recuperação conceitual de software, desenvolvimento tecnológico e validação técnica. A pesquisa bibliográfica fundamentou os temas do Capítulo 2. A análise documental concentrou-se na monografia de Silva (2022). A recuperação conceitual identificou elementos do Mapler Desktop a serem preservados, adaptados ou substituídos. O desenvolvimento tecnológico correspondeu à construção do artefato em JavaScript moderno. A validação técnica foi conduzida por testes automatizados, matriz de rastreabilidade e microbenchmarks.

Quanto à abordagem, a pesquisa é predominantemente qualitativa, com apoio quantitativo na validação técnica. A dimensão qualitativa está presente na análise do problema, definição de requisitos e descrição das decisões de implementação. O apoio quantitativo ocorre na mensuração dos testes e microbenchmarks.

O escopo desta versão contempla: análise léxica, análise sintática, geração da AST, interpretação de algoritmos em Portugol, gerenciamento de ambiente e escopo, entrada e saída de dados, transpilação para C, Python, Java e JavaScript, interface Web e validação técnica. Não fazem parte do escopo: autenticação, persistência em nuvem, banco de dados, gerenciamento de turmas, colaboração em tempo real, funcionamento offline como PWA, depuração passo a passo, breakpoints, inspeção visual de variáveis, botão de pausa, botão de parada e transpilador Ruby funcional. Também não foi realizada validação pedagógica com turmas reais; a avaliação conduzida é exclusivamente técnica.


## 3.2 Procedimentos de desenvolvimento

### 3.2.1 Análise do Mapler Desktop e recuperação conceitual

A primeira etapa consistiu na análise do Mapler Desktop, documentado por Silva (2022), com o objetivo de identificar elementos conceituais e arquiteturais a serem preservados na versão Web. Esse procedimento aproxima-se da noção de engenharia reversa proposta por Chikofsky e Cross (1990), entendida como o processo de analisar um sistema existente para identificar componentes e representações em nível mais elevado de abstração. No contexto deste trabalho, a recuperação não teve finalidade de cópia direta de código, mas de identificação de decisões de projeto que orientassem a reimplementação.

Foram identificados como elementos de continuidade: a organização do processamento em análise léxica, análise sintática, AST e interpretação; o uso do padrão Visitor; a estrutura de ambiente para gerenciamento de escopos; a comunicação entre núcleo e interface; e a conversão do Portugol para linguagens de alto nível (conforme fundamentado nas Seções 2.2.1 a 2.2.5). Aspectos dependentes da plataforma desktop — como o modelo de interação da interface e a entrada de dados bloqueante — foram redesenhados para o contexto Web, conforme descrito na Seção 2.3.2.


### 3.2.2 Arquitetura e desenvolvimento iterativo

A arquitetura Web client-side foi adotada conforme fundamentado na Seção 2.3.3. O sistema foi estruturado em módulos JavaScript independentes, utilizando ES Modules para separar analisadores, interpretador, ambiente, eventos, AST e transpiladores. A arquitetura não inclui backend, banco de dados ou persistência em nuvem nesta versão.

O desenvolvimento foi conduzido de forma iterativa e incremental, com implementação gradual dos componentes e ciclos de construção, teste e refinamento (PRESSMAN; MAXIM, 2016; SOMMERVILLE, 2011). O Quadro 2 sintetiza as quatro iterações realizadas.

**Quadro 2 — Iterações do desenvolvimento do Mapler Web.**

| Iteração | Foco | Componentes principais |
|----------|------|----------------------|
| 1 — Núcleo linguístico | Reconhecimento léxico e montagem da AST | `AnalisadorLexico` (`lexico.js`), `AnalisadorSintatico` (`sintatico.js`) |
| 2 — Motor de execução | Interpretação da AST com Visitor e ambiente | `Interpretador` (`analisador/Interpretador.js`), `Ambiente` (`ambiente.js`) |
| 3 — Controle de fluxo | Condicionais, laços, vetores, matrizes, módulos, recursividade | Extensão do interpretador e do analisador sintático |
| 4 — Transpilação e interface | Transpiladores + editor + terminal + eventos | `TranspiladorPython.js`, `TranspiladorC.js`, `TranspiladorJava.js`, `TranspiladorJS.js`, CodeMirror, `EventosService` |

Fonte: Autor (2026).

A Figura X — Modelo de desenvolvimento iterativo e incremental.
Fonte: Adaptado de Pressman e Maxim (2016).


## 3.3 Requisitos

O levantamento de requisitos definiu as funcionalidades esperadas e as características técnicas do Mapler Web. Os requisitos foram organizados em três grupos: funcionais, não funcionais e regras de negócio.

A Figura X — Diagrama de Casos de Uso do Mapler Web.
Fonte: Autor (2026).


### 3.3.1 Requisitos funcionais

Os requisitos funcionais descrevem as ações essenciais esperadas da ferramenta. O Quadro 3 apresenta os requisitos definidos.

**Quadro 3 — Requisitos funcionais do Mapler Web.**

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF01 | Edição de código Portugol | Editor Web para escrita de algoritmos em Portugol |
| RF02 | Análise léxica | Conversão do código-fonte em sequência de tokens |
| RF03 | Análise sintática | Verificação da estrutura gramatical do programa |
| RF04 | Geração de AST | Produção da Árvore de Sintaxe Abstrata como representação intermediária |
| RF05 | Armazenamento da AST | Manutenção da AST em memória para execução ou transpilação |
| RF06 | Execução a partir da AST | Interpretação da AST com produção dos efeitos esperados |
| RF07 | Saída no terminal Web | Exibição de mensagens, resultados e erros na área de saída |
| RF08 | Entrada de dados (`ler`) | Solicitação de valores ao usuário durante a execução |
| RF09 | Transpilação para Python | Geração de código Python a partir da AST |
| RF10 | Transpilação para C | Geração de código C a partir da AST |
| RF11 | Transpilação para Java | Geração de código Java a partir da AST |
| RF12 | Transpilação para JavaScript | Geração de código JavaScript a partir da AST |

Fonte: Autor (2026).

Os seguintes requisitos foram definidos como **trabalho futuro**: RF13 — Transpilação para Ruby; RF14 — Depuração passo a passo; RF15 — Pausa ou interrupção da execução; RF16 — Visualização gráfica da AST.

> **Nota:** O RF08 encontra-se parcialmente implementado. O núcleo utiliza `async/await`, mas a interface atual utiliza `window.prompt()`, conforme limitação documentada na Seção 2.3.2.


### 3.3.2 Requisitos não funcionais

**Quadro 4 — Requisitos não funcionais do Mapler Web.**

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RNF01 | Execução no navegador | Funcionamento em ambiente Web, sem instalação local de aplicação desktop |
| RNF02 | Arquitetura client-side | Processamento do Portugol no dispositivo do usuário, sem backend de execução |
| RNF03 | Modularidade | Organização em módulos separados, facilitando manutenção e testes |
| RNF04 | Desacoplamento núcleo–interface | O interpretador não depende diretamente dos elementos visuais da página |
| RNF05 | Compatibilidade Web | Uso de HTML, CSS e JavaScript moderno |
| RNF06 | Validação automatizada | Núcleo validado por testes automatizados |
| RNF07 | Baixa latência no núcleo | Tempos de análise, interpretação e transpilação adequados nos cenários avaliados |

Fonte: Autor (2026).

Os seguintes requisitos foram definidos como **fora do escopo desta versão**: RNF08 — Funcionamento offline completo (PWA); RNF09 — Persistência de programas; RNF10 — Validação pedagógica com estudantes.


### 3.3.3 Regras de negócio

**Quadro 5 — Regras de negócio e delimitações funcionais.**

| ID | Regra |
|----|-------|
| RN01 | A execução depende da geração bem-sucedida da AST |
| RN02 | A transpilação depende da AST previamente construída |
| RN03 | Erros léxicos ou sintáticos impedem a execução |
| RN04 | Resultados do comando `escrever` devem ser exibidos no terminal Web |
| RN05 | Mensagens de erro devem ser exibidas de forma compreensível |
| RN06 | A entrada de dados suspende a execução até o fornecimento do valor |
| RN07 | Ruby não deve ser tratado como transpilador funcional nesta versão |
| RN08 | Depuração passo a passo não deve ser apresentada como recurso implementado |

Fonte: Autor (2026).


## 3.4 Arquitetura tecnológica e ferramentas

A arquitetura foi definida a partir do objetivo de executar o núcleo de processamento no navegador, sem backend, banco de dados ou autenticação nesta versão. O Quadro 6 sintetiza as tecnologias utilizadas.

**Quadro 6 — Tecnologias e ferramentas utilizadas no desenvolvimento do Mapler Web.**

| Categoria | Tecnologia | Finalidade |
|-----------|-----------|-----------|
| Linguagem base | JavaScript (ES6+) | Implementação do núcleo, transpiladores e integração com interface |
| Modularização | ES Modules | Separação de responsabilidades entre arquivos |
| Estrutura de interface | HTML + CSS | Elementos visuais e estilização |
| Editor de código | CodeMirror | Edição de código Portugol no navegador |
| Testes automatizados | Jest | Validação técnica dos módulos do núcleo |
| Benchmark | Scripts JS em Node.js/V8 | Medição de etapas do pipeline computacional |
| Comunicação interna | EventosService | Desacoplamento entre interpretador e interface |
| Representação intermediária | AST | Estrutura compartilhada por interpretador e transpiladores |
| Padrão arquitetural | Visitor | Percurso da AST pelo interpretador e transpiladores |

Fonte: Autor (2026).

O editor CodeMirror foi configurado com realce sintático baseado em `text/x-pascal`, por apresentar maior proximidade visual com estruturas comuns em pseudolinguagens educacionais. Essa configuração atende ao objetivo de melhorar a legibilidade do código, sem implicar a existência de um modo sintático específico do Portugol no editor.


## 3.5 Pipeline de processamento

O pipeline de processamento do Mapler Web segue a organização conceitual apresentada na Seção 2.2.1 e sintetizada na Figura 2 do Capítulo 2: código-fonte em Portugol → análise léxica → análise sintática → AST → interpretação ou transpilação.

Na implementação, o fluxo foi organizado em duas fases. Na primeira, o código digitado pelo usuário é submetido à análise léxica e sintática; quando bem-sucedida, a AST é armazenada no estado da aplicação. Na segunda, a AST é utilizada pelo interpretador para execução do programa ou pelos transpiladores para geração de código em C, Python, Java e JavaScript. Essa separação reduz o acoplamento entre análise e execução e permite que a mesma AST seja reutilizada por múltiplos visitantes, conforme fundamentado na Seção 2.2.5.

A comunicação entre núcleo e interface é mediada pelo `EventosService`, que emite notificações para saída de dados, erros e solicitação de entrada, evitando que o interpretador manipule diretamente o DOM.


## 3.6 Estratégia de validação técnica

A validação técnica foi planejada para verificar se os componentes do núcleo funcionam de maneira coerente com os requisitos definidos. A estratégia combinou três instrumentos: testes automatizados com Jest, matriz de rastreabilidade e microbenchmarks.

Os testes automatizados contemplaram testes unitários (analisador léxico, analisador sintático, estruturas de erro) e testes de integração (fluxos completos de análise → AST → interpretação). Cenários avançados incluíram condicionais, laços, vetores, matrizes, módulos, chamadas de função e recursividade. A suíte de testes foi estruturada para apoiar a verificação contínua durante o desenvolvimento, reduzindo o risco de regressões.

A matriz de rastreabilidade relacionou os requisitos da Seção 3.3 com evidências de implementação e validação, permitindo verificar lacunas entre especificação e construção. Requisitos não implementados foram explicitamente classificados como fora do escopo ou trabalho futuro. Os microbenchmarks observaram o tempo de processamento de etapas do núcleo (análise léxica, sintática, interpretação e transpilação) em ambiente Node.js/V8, com múltiplas iterações e descarte de execuções iniciais. Seus resultados devem ser interpretados como medições isoladas do núcleo, pois não incluem custos de interface, DOM ou interação do usuário. Os resultados quantitativos são apresentados no Capítulo 4.

É importante destacar que a validação é técnica, não pedagógica. Os testes verificam aspectos internos da ferramenta — reconhecimento de tokens, geração da AST, execução, transpilação e tratamento de erros — e não demonstram impacto no aprendizado. Uma avaliação educacional com turmas reais permanece como possibilidade futura.
