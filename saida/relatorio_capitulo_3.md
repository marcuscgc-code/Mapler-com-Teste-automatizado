# Relatório de Edição — Capítulo 3 (Metodologia)

**Versão original:** ~25+ páginas | **Versão reescrita:** ~12–14 páginas estimadas


## 1. O que foi cortado

| Item removido | Seção original | Justificativa |
|---------------|----------------|---------------|
| 3 parágrafos introdutórios redundantes | Intro Cap. 3 | Repetiam conteúdo de 3.1 quase literalmente |
| Menção duplicada de Figura 6 / Figura X | Intro Cap. 3 | Mesma figura referenciada com duas numerações |
| ~4 parágrafos de classificação excessiva | 3.1 | "Pesquisa tecnológica" + repetição de procedimentos já listados na intro |
| Delimitação de escopo excessivamente detalhada | 3.1 | Compactada em 1 parágrafo |
| Figura procedimentos técnicos (Figura 7/X) | 3.2 | Redundante com a Figura de procedimentos metodológicos |
| Figura engenharia reversa Chikofsky (Figura 8) | 3.2.1 | Excesso teórico para TCC de graduação |
| ~3 parágrafos sobre engenharia reversa teórica | 3.2.1 | Conceito mantido em 1 frase; detalhamento removido |
| Repetição de elementos de continuidade (AST, Visitor, ambiente) | 3.2.1 | Já fundamentados no Cap. 2, seções 2.2.1–2.2.5 |
| Parágrafo "preserva proposta educacional" | 3.2.1 | Repetido da introdução e de 2.1.4 |
| **Seção 3.2.4 inteira** (Adaptação entrada/saída) | 3.2.4 | Repete integralmente 2.3.2 (Event Loop, Promise, window.prompt) |
| Citações redundantes nas iterações | 3.2.3 | Iterações transformadas em tabela compacta |
| Parágrafo "diferentemente de IDEs tradicionais" | 3.3 intro | Análise do diagrama UC — excesso |
| Coluna "Situação Metodológica" nos RF | 3.3.1 | Mistura planejamento com resultado (pertence ao Cap. 4) |
| Coluna "Status" nos RNF | 3.3.2 | Idem |
| Coluna "Descrição Detalhada e Origem" nos RF | 3.3.1 | Compactada para "Descrição" de 1 linha |
| **Figura pipeline (Figura 9 duplicada)** | 3.5 | Terceira aparição no TCC — já é Figura 2 no Cap. 2 |
| **Tabela de categorias de tokens** (sem número) | 3.5.2 | Pertence ao Cap. 4 — resultado de implementação |
| **Seção 3.5.1** (Fluxo geral detalhado) | 3.5.1 | Detalhes de `state.ast`, `state.astGenerated` — implementação |
| **Seção 3.5.2** (Análise léxica/sintática) | 3.5.2 | Repete Cap. 2 seção 2.2.2 |
| **Seção 3.5.3** (AST, interpretador, ambiente) | 3.5.3 | Repete Cap. 2 seções 2.2.3–2.2.5 + detalhes de implementação |
| **Seção 3.5.4** (EventosService detalhado) | 3.5.4 | Detalhes de eventos específicos — pertence ao Cap. 4 |
| Subseções 3.6.1 e 3.6.2 | 3.6.x | Fundidas em seção única de 3 parágrafos |
| **Seção 3.7 inteira** (Limitações) | 3.7 | Todas as 5 limitações já declaradas em 3.1, 3.3.1 e 3.3.2 |


## 2. O que foi mantido

| Item mantido | Seção | Citações preservadas |
|--------------|-------|---------------------|
| Tipo de pesquisa (aplicada, exploratória, descritiva) | 3.1 | Gil (2010), Prodanov e Freitas (2013) |
| Pesquisa bibliográfica, documental, recuperação conceitual | 3.1 | Silva (2022) |
| Delimitação de escopo (completa) | 3.1 | — |
| Recuperação conceitual / engenharia reversa | 3.2.1 | Chikofsky e Cross (1990) |
| Elementos de continuidade (referência ao Cap. 2) | 3.2.1 | — |
| Arquitetura client-side (referência ao Cap. 2) | 3.2.2 | — |
| Desenvolvimento iterativo (4 iterações) | 3.2.2 | Pressman e Maxim (2016), Sommerville (2011) |
| Diagrama de Casos de Uso | 3.3 | — |
| RF01–RF12 com numeração oficial | 3.3.1 | — |
| RF13–RF16 como trabalho futuro | 3.3.1 | — |
| Nota sobre RF08 (window.prompt como limitação) | 3.3.1 | — |
| RNF01–RNF07 | 3.3.2 | — |
| RNF08–RNF10 como fora do escopo | 3.3.2 | — |
| Regras de negócio RN01–RN08 | 3.3.3 | — |
| Quadro de tecnologias | 3.4 | — |
| CodeMirror com text/x-pascal | 3.4 | — |
| Pipeline como referência ao Cap. 2 | 3.5 | — |
| EventosService (menção funcional) | 3.5 | — |
| Testes Jest (unitários + integração) | 3.6 | — |
| Matriz de rastreabilidade | 3.6 | — |
| Microbenchmarks (Node.js/V8 + limitações) | 3.6 | — |
| Validação técnica ≠ validação pedagógica | 3.6 | — |


## 3. Figuras mantidas

| Figura | Conteúdo | Status |
|--------|----------|--------|
| Procedimentos metodológicos | Visão geral das etapas | ✅ Mantida (corrigir numeração) |
| Desenvolvimento iterativo | Modelo iterativo e incremental | ✅ Mantida (renumerar) |
| Diagrama de Casos de Uso | Interações usuário–sistema | ✅ Mantida (renumerar) |

**Figuras removidas:** Procedimentos técnicos (redundante), Chikofsky (excesso teórico), Pipeline duplicado (já no Cap. 2).


## 4. Quadros mantidos

| Quadro | Conteúdo | Status |
|--------|----------|--------|
| Quadro 2 | Iterações do desenvolvimento | ✅ Novo (substitui texto prolixo) |
| Quadro 3 | Requisitos funcionais RF01–RF12 | ✅ Compactado (sem coluna "Situação") |
| Quadro 4 | Requisitos não funcionais RNF01–RNF07 | ✅ Compactado (sem coluna "Status") |
| Quadro 5 | Regras de negócio RN01–RN08 | ✅ Compactado |
| Quadro 6 | Tecnologias e ferramentas | ✅ Mantido |

**Quadros removidos:** Tabela de tokens (pertence ao Cap. 4).


## 5. Riscos de perda de conteúdo

| Risco | Severidade | Mitigação aplicada |
|-------|-----------|-------------------|
| Remoção da seção 3.2.4 pode omitir adaptação de E/S | Baixa | Coberta no Cap. 2 (2.3.2) + menção em 3.2.1 + nota no RF08 |
| Remoção de 3.5.1–3.5.4 pode eliminar detalhes do pipeline | Média | Detalhes de implementação pertencem ao Cap. 4; conceitos preservados via referência ao Cap. 2 |
| Remoção de 3.7 (Limitações) | Baixa | Todas as limitações já declaradas em 3.1 (escopo), 3.3.1 (RF futuro), 3.3.2 (RNF fora do escopo) |
| Remoção da Figura Chikofsky | Baixa | Conceito de recuperação conceitual mantido no texto de 3.2.1 |
| Compactação dos RF/RNF pode parecer superficial | Média | Descrições reduzidas mas completas; coluna de status reservada para Cap. 4 |
| Numeração de quadros precisa revisão global | Alta | Numeração provisória aplicada (Quadros 2–6); revisão final com todos os capítulos necessária |
