# Relatório de Edição — Capítulo 2 (Referencial Teórico)

**Versão original:** ~25+ páginas | **Versão reescrita:** ~12–15 páginas estimadas


## 1. O que foi cortado

| Item removido | Seção original | Justificativa |
|---------------|----------------|---------------|
| Parágrafos sobre Hermans/Hedy (como referência isolada de carga cognitiva) | 2.1.1 | Tangencial; Hermans já citada em 2.1.3 |
| Parágrafos redundantes sobre variações do Portugol | 2.1.2 | Fusionados em texto mais conciso |
| 3º parágrafo descritivo das IDEs brasileiras | 2.1.3 | Informação já coberta no Quadro 1 |
| **Quadro 2** (Mapler Desktop vs. Mapler Web) | 2.1.4 | Regra explícita do usuário; conteúdo repetido do Quadro 1 + texto |
| ~7 parágrafos repetitivos do histórico Mapler | 2.1.4 | Repetiam introdução e justificativa; condensados em 3 parágrafos |
| Parágrafos sobre limitações desktop (repetidos da introdução) | 2.1.4 | Redundância com Cap. 1 |
| **Figura de Nystrom** (caminhos de implementação) | 2.2.1 | Regra explícita; conceitual demais para TCC de graduação |
| **Quadro 3** (paralelo terminológico gramática formal) | 2.2.2 | Regra explícita; didático demais |
| Parágrafos extensos sobre precedência de operadores | 2.2.2 | Compactados em 1 frase |
| Parágrafo "declarações vs. expressões" da AST | 2.2.3 | Detalhamento de implementação; pertence ao Cap. 3/4 |
| Exemplos detalhados de coerção de tipos | 2.2.4 | Didático demais |
| Subseção separada sobre Expression Problem | 2.10–2.11 | Fundido em 2.2.5 como referência |
| **Figura do V8** | 2.3.x | Regra explícita do usuário |
| Detalhes didáticos de sintaxe ES6 | 2.3.1 | Não essencial para referencial |
| Comparação detalhada client-side vs. server-side | 2.3.3 | Compactada em vantagens/limitações |
| Subseção "UML" (2.1 original do sumário) | Sumário | Deslocada; não pertence ao Cap. 2 |


## 2. O que foi mantido

| Item mantido | Seção | Citações preservadas |
|--------------|-------|---------------------|
| Dificuldades no ensino de algoritmos | 2.1.1 | Santos (2018), Raabe e Silva (2005), Deters et al. (2008) |
| Teoria da Carga Cognitiva | 2.1.1 | Sweller (1988) |
| Definição de Portugol e comandos | 2.1.2 | Manzano (2010) |
| Escopo do Portugol no Mapler Web | 2.1.2 | — |
| IDEs educacionais brasileiras e Web | 2.1.3 | Noschang et al. (2014), Feeley e Melançon (2022), Jefferson, Gregg e Piech (2024), Bachmann et al. (2024), Blažauskas et al. (2025) |
| Histórico UFMA-CP → MACP → IFMA → Mapler Desktop | 2.1.4 | Silva (2022), Neto et al. (2006) |
| Menção ao Prof. Daniel Lima Gomes Júnior | 2.1.4 | — |
| Compiladores vs. Interpretadores vs. Transpiladores | 2.2.1 | Aho et al. (2007), Nystrom (2021) |
| Pipeline de processamento | 2.2.1 | — |
| Análise léxica (tokens) + exemplo `idade <- 18` | 2.2.2 | — |
| Análise sintática descendente recursiva + produção BNF | 2.2.2 | Grune et al. (2012), Nystrom (2021) |
| Definição e papel da AST | 2.2.3 | Aho et al. (2007), Nystrom (2021) |
| Ambiente encadeado e escopo | 2.2.4 | Scott (2015) |
| Verificação de tipos em tempo de execução | 2.2.4 | — |
| Padrão Interpreter vs. Visitor | 2.2.5 | Gamma et al. (1995), Wadler (1998), Torgersen (2004), Silva (2022) |
| JavaScript moderno e ES Modules | 2.3.1 | — |
| JIT dos motores modernos (sem figura) | 2.3.1 | Nicoll (2020) |
| Event Loop, Promise, async/await | 2.3.2 | — |
| Arquitetura client-side (vantagens e limitações) | 2.3.3 | — |


## 3. Figuras mantidas

| Figura | Conteúdo | Status |
|--------|----------|--------|
| Pipeline do Mapler Web | Fluxo: código → léxico → sintático → AST → interpretação/transpilação | ✅ Mantida |
| AST (expressão aritmética) | Exemplo conceitual de árvore | ✅ Mantida |
| Interface histórica do Mapler | Versão anterior do ecossistema | ✅ Mantida com `[CONFIRMAR REFERÊNCIA]` |

**Figuras removidas:** Figura de Nystrom (caminhos de implementação), Figura do V8.


## 4. Quadros mantidos

| Quadro | Conteúdo | Status |
|--------|----------|--------|
| Quadro 1 | Comparação de ferramentas educacionais | ✅ Mantido e compactado (removida coluna "Depuração") |

**Quadros removidos:** Quadro 2 (Desktop vs. Web), Quadro 3 (paralelo terminológico).


## 5. Riscos de perda de conteúdo

| Risco | Severidade | Mitigação aplicada |
|-------|-----------|-------------------|
| Remoção do Quadro 2 elimina detalhes da comparação Desktop vs. Web | Baixa | Informação essencial preservada no texto de 2.1.4 e no Quadro 1 |
| Remoção do Quadro 3 dificulta entendimento de nomenclatura formal | Baixa | Conceitos de tokens e gramática explicados no texto de 2.2.2 |
| Compactação do histórico pode omitir papel de Daniel Lima Gomes Júnior | Média | Menção mantida explicitamente em 2.1.4 |
| Remoção da Figura de Nystrom reduz contextualização do pipeline | Baixa | Figura do pipeline do Mapler Web cumpre papel equivalente |
| Compactação da seção 2.3 reduz justificativa técnica | Média | async/await e client-side justificados em subseções próprias |
| Seção 2.3 reconstruída parcialmente (texto original truncado) | Média | Conteúdo baseado no sumário, na introdução e nas seções visíveis do TCC |
