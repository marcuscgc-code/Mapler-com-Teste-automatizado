2. REFERENCIAL TEÓRICO
   Este capítulo apresenta a fundamentação teórica que sustenta o desenvolvimento do Mapler Web. A discussão organiza-se em três eixos: (i) o contexto educacional que motiva a ferramenta, considerando dificuldades no ensino de algoritmos, o papel do Portugol e o panorama de IDEs educacionais, incluindo o histórico do projeto Mapler; (ii) os fundamentos de compiladores e interpretadores que sustentam a implementação, como análise léxica, análise sintática, Árvore de Sintaxe Abstrata (AST), ambiente de execução, escopo e padrões de projeto; e (iii) a plataforma Web como ambiente de execução, considerando JavaScript moderno, arquitetura client-side e motores JavaScript.

2.1 O Ensino de Programação e Ferramentas Educacionais
2.1.1 Dificuldades no ensino de algoritmos e carga cognitiva
A lógica de programação constitui base fundamental para a formação de profissionais nas áreas de Computação. Segundo Santos (2018), o desenvolvimento do raciocínio lógico, da capacidade de abstração e da elaboração estruturada do pensamento é essencial tanto no meio acadêmico quanto no mercado tecnológico. Raabe e Silva (2005) observam que estudantes iniciantes frequentemente enfrentam obstáculos relacionados à compreensão de algoritmos e à transposição da solução pensada para uma linguagem formal. Deters et al. (2008) também destacam que as dificuldades em disciplinas de algoritmos estão associadas a fatores como abstração, formalismo sintático e falta de familiaridade com a estrutura de programas.
A Teoria da Carga Cognitiva, proposta por Sweller (1988), contribui para explicar esse fenômeno: a memória de trabalho possui capacidade limitada, e a aprendizagem pode ser prejudicada quando o estudante precisa lidar simultaneamente com lógica algorítmica, regras de sintaxe, palavras-chave em língua estrangeira, operadores, tipos de dados e mensagens de erro pouco intuitivas. Nesse cenário, ferramentas educacionais baseadas em pseudolinguagens podem reduzir parte da carga extrínseca associada à sintaxe de linguagens comerciais, permitindo que o foco inicial esteja na estruturação lógica da solução.

2.1.2 Pseudolinguagens e o Portugol
Pseudolinguagens são formas intermediárias de representação algorítmica que combinam proximidade com a linguagem natural e estrutura formal suficiente para expressar instruções computacionais. No Brasil, o Portugol consolidou-se como estratégia pedagógica amplamente utilizada em disciplinas introdutórias. Segundo Manzano (2010), o uso de comandos em português, como se, senao, enquanto, ler e escrever, facilita a compreensão inicial da lógica de programação, pois reduz a necessidade de lidar com palavras-chave em inglês logo no primeiro contato com algoritmos.
Não existe uma especificação única e universal do Portugol. Diferentes ferramentas adotam variações próprias, com conjuntos distintos de palavras reservadas, regras sintáticas e recursos disponíveis. No contexto deste trabalho, o Mapler Web preserva a base conceitual do Portugol utilizada no ecossistema Mapler, contemplando tipos de dados primitivos, estruturas condicionais, laços de repetição, comandos de entrada e saída, módulos, parâmetros, retorno de valores, vetores e matrizes.
2.1.3 IDEs educacionais e ambientes Web de programação
IDEs educacionais são ferramentas que priorizam a simplicidade de interface, o feedback imediato e mensagens de erro compreensíveis para estudantes sem experiência prévia. No cenário brasileiro, destacam-se o VisuAlg, o Portugol Studio (NOSCHANG et al., 2014) e o Mapler Desktop (SILVA, 2022). O VisuAlg popularizou-se como ambiente de apoio ao ensino de lógica em Portugol, enquanto o Portugol Studio oferece uma IDE mais robusta para escrita e execução de algoritmos. O Mapler Desktop diferencia-se por enfatizar não apenas a execução do Portugol, mas também a conversão para linguagens de programação de alto nível.
Mais recentemente, observa-se uma tendência de migração de ferramentas educacionais para o navegador. O codeBoot é um ambiente online voltado ao ensino de programação para iniciantes (FEELEY; MELANÇON, 2022). O PyodideU explora a execução de Python inteiramente no navegador (JEFFERSON; GREGG; PIECH, 2024). O WebTigerPython oferece uma IDE Python de baixo limiar de entrada diretamente no navegador (BACHMANN et al., 2024). Blažauskas et al. (2025) demonstram a viabilidade de interpretadores executados no navegador em ambientes educacionais leves. O Mapler Web aproxima-se dessa tendência ao propor uma ferramenta baseada em Portugol, executada no navegador como aplicação client-side, com interpretação local e transpilação para múltiplas linguagens.
O Quadro 1 apresenta uma comparação entre algumas ferramentas educacionais relacionadas ao ensino de programação.

Ferramenta
Plataforma
Linguagem principal
Sem instalação local
Usa Portugol
Transpilação
Depuração
VisuAlg
Desktop
Portugol
Não
Sim
Pascal
Sim
Portugol Studio
Desktop
Portugol
Não
Sim
Não é foco principal
Sim
Mapler Desktop
Desktop Java
Portugol
Não
Sim
Pascal, C, C++, Java e Python
Sim
PyodideU
Web
Python
Sim
Não
Não
Parcial
codeBoot
Web
Linguagens educacionais/Web
Sim
Não
Não
Sim
WebTigerPython
Web
Python
Sim
Não
Não
Limitado
Mapler Web
Web client-side
Portugol
Sim
Sim
C, Python, Java e JavaScript
Trabalho futuro

Fonte: Elaborado pelo autor (2026), com base em Silva (2022), Noschang et al. (2014), Jefferson, Gregg e Piech (2024), Feeley e Melançon (2022) e Bachmann et al. (2024).
A comparação evidencia que o Mapler Web busca atender a um espaço específico: IDE educacional baseada em Portugol, executada no navegador, sem instalação local de aplicação desktop e com suporte à transpilação para múltiplas linguagens.

2.1.4 O projeto Mapler: do UFMA-CP ao Mapler Desktop
O projeto Mapler possui trajetória vinculada ao desenvolvimento de ferramentas de apoio ao ensino de programação no Maranhão. Sua origem remonta ao ambiente UFMA-CP, concebido na Universidade Federal do Maranhão. Posteriormente, a ferramenta evoluiu para o MACP, tendo o professor Daniel Lima Gomes Júnior papel fundamental na transição da iniciativa para o Instituto Federal do Maranhão (IFMA), onde o projeto continuou a ser desenvolvido por meio de trabalhos acadêmicos.

Figura X – Interface de versão anterior do ecossistema Mapler.
Fonte: Neto et al. (2006).
Essa continuidade culminou no Mapler Desktop, documentado por Silva (2022) na monografia Interpretador Mapler. A versão desktop foi implementada em Java e organizada em torno de um interpretador de Portugol, oferecendo análise léxica, análise sintática, geração de AST, interpretação, gerenciamento de ambiente e escopo, depuração passo a passo e conversão para linguagens como Pascal, C, C++, Java e Python. Silva (2022) descreve o pipeline de processamento — código-fonte, análise léxica, análise sintática, AST e interpretação — e o uso do padrão Visitor para navegação da árvore, conceitos que constituem a base técnica preservada e reimplementada no Mapler Web.
A principal diferença introduzida pelo Mapler Web não está na ruptura com essa base conceitual, mas na mudança de plataforma. Enquanto o Mapler Desktop depende de instalação local e de ambiente Java compatível, o Mapler Web reorganiza o núcleo de processamento em JavaScript moderno para execução no navegador, reduzindo barreiras de acesso em laboratórios, computadores compartilhados e dispositivos com restrições de instalação.

2.2 Fundamentos de Compiladores e Interpretadores
2.2.1 Compiladores, Interpretadores e Transpiladores
O desenvolvimento do Mapler Web depende de conceitos clássicos de processamento de linguagens. Segundo Aho et al. (2007), compiladores são programas que traduzem código escrito em uma linguagem fonte para uma linguagem alvo, frequentemente de nível mais baixo ou mais próxima da máquina. Interpretadores, por sua vez, executam diretamente o programa a partir do código-fonte ou de uma representação intermediária, sem necessariamente gerar um executável independente.
O Mapler Web classifica-se primariamente como um interpretador baseado em árvore, pois executa programas em Portugol a partir de uma AST previamente gerada. Essa abordagem é semelhante ao modelo conhecido como tree-walking interpreter, descrito por Nystrom (2021), no qual o interpretador percorre os nós da árvore e executa ações associadas a cada construção da linguagem.
Além da interpretação, o Mapler Web implementa transpiladores. A transpilação, também chamada de tradução fonte-a-fonte, consiste em converter código de uma linguagem para outra linguagem de nível semelhante de abstração. No caso do Mapler Web, o código Portugol pode ser convertido para C, Python, Java e JavaScript, utilizando a AST como representação intermediária comum.
Nystrom (2021) representa o processamento de linguagens por meio de diferentes caminhos possíveis, incluindo interpretação direta, geração de bytecode, uso de máquina virtual e geração de código. Essa visão ajuda a compreender que não existe uma única arquitetura para implementar uma linguagem, mas diferentes combinações de etapas.
A Figura 2 ilustra, de forma conceitual, diferentes caminhos possíveis para a implementação de linguagens de programação. Essa visão auxilia na compreensão da posição ocupada pelo Mapler Web, que adota interpretação baseada em AST e transpilação fonte-a-fonte para linguagens de alto nível.

Figura 2 – Caminhos possíveis para implementação de uma linguagem de programação.
Fonte:Adaptado Nystrom (2021).
No Mapler Web, o fluxo adotado pode ser compreendido de forma simplificada como: código-fonte em Portugol, análise léxica, análise sintática, AST, interpretação ou transpilação. Esse pipeline é apresentado conceitualmente na Figura 3.
A Figura 3 sintetiza o pipeline conceitual adotado no Mapler Web. A imagem é apresentada no referencial teórico para antecipar, em nível abstrato, a relação entre análise léxica, análise sintática, AST, interpretação e transpilação, conceitos que serão retomados metodologicamente no Capítulo 3 e avaliados como resultados no capítulo 4.

Figura 3 – Pipeline conceitual de processamento do Mapler Web.
Fonte: Autor (2026).
Esse pipeline organiza a base técnica da ferramenta: a análise léxica transforma caracteres em tokens; a análise sintática organiza tokens em uma AST; e a AST é utilizada tanto pelo interpretador quanto pelos transpiladores. A separação dessas etapas favorece modularidade, testabilidade e extensão do sistema.
2.2.2 Analise Léxica e análise sintática
A análise léxica é a primeira etapa do processamento. Sua função é ler o código-fonte como sequência de caracteres e agrupá-los em unidades significativas chamadas tokens. Cada token representa uma categoria da linguagem, como identificadores, palavras reservadas, operadores, literais numéricos, cadeias de caracteres ou delimitadores. Por exemplo, a instrução idade <- 18 gera uma sequência de tokens contendo um identificador, um símbolo de atribuição e um literal inteiro.
Após a análise léxica, a análise sintática verifica se a sequência de tokens obedece às regras gramaticais da linguagem. Grune et al. (2012) destacam que essa etapa transforma uma sequência linear de símbolos em uma estrutura hierárquica, permitindo reconhecer comandos, expressões, blocos e declarações. Uma produção como declaracaoVariavel → IDENTIFICADOR ":" TIPO ";" indica que uma declaração válida deve seguir ordem específica; assim, idade : inteiro; é válida, enquanto inteiro : idade; viola a gramática.

Fonte: Adaptado de Nystrom (2021) e Silva(2022)
O Mapler Web utiliza uma estratégia de análise sintática descendente recursiva. Nessa abordagem, cada regra gramatical é implementada como uma função, e regras mais gerais chamam regras mais específicas conforme a estrutura do programa é reconhecida. Nystrom (2021) apresenta essa estratégia como adequada para interpretadores implementados manualmente, com clareza na relação entre gramática e código. Essa organização também facilita o tratamento de precedência de operadores e a geração de mensagens de erro compreensíveis para o estudante.
2.2.3 Árvore de Sintaxe Abstrata
Após a análise sintática, o programa é representado por meio de uma Árvore de Sintaxe Abstrata (AST). A AST é uma estrutura hierárquica que contém os elementos essenciais do programa, abstraindo detalhes sintáticos desnecessários para interpretação ou geração de código. Aho et al. (2007) e Nystrom (2021) apresentam a AST como representação intermediária comum em compiladores e interpretadores. Diferentemente de uma árvore de análise, que inclui toda a derivação gramatical, a AST preserva apenas a estrutura essencial, tornando-se mais compacta e adequada às etapas posteriores.
A Figura 4 apresenta um exemplo conceitual de representação em árvore para uma expressão aritmética. Sua inclusão neste capítulo justifica-se por apoiar a compreensão da AST como estrutura intermediária capaz de representar relações hierárquicas e precedência de operadores.

Figura 4 – Exemplo conceitual de representação de expressão em AST.
Fonte: Autor (2026).
No Mapler Web, a AST funciona como ponto de convergência entre análise sintática, interpretação e transpilação. O analisador sintático gera a árvore; o interpretador percorre seus nós para executar o programa; e os transpiladores percorrem a mesma estrutura para produzir código nas linguagens-alvo. Essa centralidade da AST favorece a extensão da ferramenta, pois novos visitantes ou linguagens-alvo podem ser adicionados sem reescrever as etapas de análise léxica e sintática.

2.2.4 Ambiente, escopo e verificação de tipos
A execução de programas exige o gerenciamento de variáveis, valores, tipos e escopos. Em interpretadores baseados em AST, esse papel é desempenhado por uma estrutura chamada ambiente ou tabela de símbolos. Scott (2015) destaca que ambientes de execução são fundamentais para relacionar identificadores aos valores associados durante a execução.
No Mapler Web, o ambiente armazena variáveis declaradas, valores atribuídos e informações de tipo, além de representar escopos. O modelo de ambientes encadeados é utilizado: quando uma variável é buscada, o ambiente atual é consultado primeiro; se o identificador não for encontrado, a busca prossegue em um ambiente superior. Esse mecanismo viabiliza blocos internos, chamadas de módulos e recursividade, mantendo isolamento entre contextos locais e globais.
A verificação de tipos ocorre em tempo de execução, coerentemente com a natureza interpretada do Mapler Web. Antes de efetivar atribuições, o ambiente verifica se o valor é compatível com o tipo declarado. Esse mecanismo contribui para tornar o comportamento da ferramenta previsível e para oferecer feedback claro ao estudante.
2.2.5 Padrões Interpreter e Visitor
O desenvolvimento de um interpretador baseado em AST exige uma estratégia para associar comportamento aos nós da árvore. No padrão Interpreter clássico (GAMMA et al., 1995), cada classe possui a lógica necessária para interpretar a própria construção. Embora adequada para linguagens pequenas, essa abordagem torna-se limitada quando a AST precisa ser percorrida por diferentes operações, como ocorre no Mapler Web, em que a mesma árvore serve à interpretação e à transpilação em múltiplas linguagens.
O padrão Visitor oferece uma alternativa mais adequada. Segundo Gamma et al. (1995), o Visitor permite definir novas operações sobre uma estrutura de objetos sem modificar as classes que a compõem. No Mapler Web, cada nó da AST implementa um método aceitar(visitante), que delega ao visitante a operação correspondente. O interpretador é um visitante que percorre a árvore e executa os comandos; os transpiladores são visitantes que percorrem a mesma estrutura e geram código em C, Python, Java ou JavaScript. Essa separação entre estrutura e operação está alinhada à solução do Expression Problem (WADLER, 1998; TORGERSEN, 2004) e preserva continuidade conceitual com o Mapler Desktop, que já adotava o Visitor conforme documentado por Silva (2022).

2.3 Plataforma Web e arquitetura client-side
2.3.1 Javascript moderno e ES Modules
A implementação do Mapler Web utiliza JavaScript moderno como linguagem de desenvolvimento do núcleo de processamento. Recursos como ES Modules, classes, declarações const e let, funções de seta, template literals, desestruturação e operadores de coalescência nula permitem organizar o código de forma modular e legível. Os ES Modules, em particular, viabilizam a separação do sistema em arquivos independentes, como analisador léxico, analisador sintático, interpretador, transpiladores, ambiente e serviço de eventos, importados conforme necessário.
A escolha por JavaScript justifica-se pela necessidade de execução direta no navegador, sem dependência de compilação prévia ou ambiente de execução externo. Motores JavaScript modernos, como V8, SpiderMonkey e JavaScriptCore, incorporam técnicas de compilação Just-In-Time (JIT), que contribuem para a viabilidade técnica de aplicações client-side nos cenários avaliados (NICOLL, 2020). Esse aspecto é relevante para o Mapler Web, pois o pipeline de processamento precisa ser executado integralmente no navegador com tempo de resposta compatível com o uso educacional interativo.

2.3.2 Event Loop, Promise e async/await
JavaScript adota um modelo de execução baseado em Event Loop e fila de tarefas. Esse modelo permite que operações de entrada e saída sejam tratadas de forma assíncrona, sem bloquear permanentemente o fluxo geral da aplicação. Para o Mapler Web, esse aspecto é relevante na implementação do comando ler, que exige entrada de dados pelo usuário durante a execução do algoritmo.
O padrão Promise, combinado com a sintaxe async/await, permite escrever operações assíncronas com estrutura sequencial. No Mapler Web, o núcleo do interpretador utiliza async/await para suspender a execução enquanto aguarda a entrada de dados, retomando-a após o recebimento do valor. Na versão atual, a interface de entrada utiliza window.prompt(), o que constitui uma limitação reconhecida, pois essa função bloqueia a thread principal do navegador e oferece uma experiência de interação limitada. A substituição por um componente de entrada integrado à própria interface da IDE é indicada como melhoria futura. Essa abordagem adapta para o ambiente Web o modelo de entrada de dados que, no Mapler Desktop, operava de forma síncrona e bloqueante no ambiente Java.

2.3.3 Arquitetura client-side em ferramentas educacionais
O Mapler Web adota uma arquitetura client-side, na qual todo o processamento do código Portugol ocorre no navegador. Análise léxica, análise sintática, geração de AST, interpretação e transpilação são executadas pelos módulos JavaScript carregados na página, sem comunicação com servidor para o processamento do código.
Essa decisão arquitetural oferece vantagens relevantes para o contexto educacional: (a) não depende de backend para análise, interpretação e transpilação do código; (b) evita o envio do código do estudante a servidores de execução; (c) simplifica a implantação da ferramenta como aplicação Web estática; e (d) amplia a portabilidade, uma vez que o uso ocorre em navegadores modernos.
A principal limitação do modelo client-side é a dependência do desempenho do dispositivo do usuário. Em navegadores modernos, contudo, os motores JavaScript oferecem desempenho compatível com o processamento de algoritmos educacionais de complexidade típica em disciplinas introdutórias. Funcionalidades como persistência em nuvem, autenticação e gerenciamento de turmas demandariam uma camada adicional de backend. Já recursos como depuração passo a passo, pausa, parada e inspeção visual de variáveis permanecem como possibilidades de evolução futura da interface e do núcleo de execução.

2.3.4 Performance e o Motor V8 (Just-In-Time Compilation)
A execução de aplicações complexas no navegador tornou-se viável em razão da evolução dos motores JavaScript modernos. É importante delimitar corretamente esse processo no Mapler Web: o motor JavaScript não executa nem otimiza diretamente o código Portugol escrito pelo estudante. O que é executado e otimizado pelo navegador são os módulos JavaScript da aplicação, incluindo analisador léxico, analisador sintático, interpretador e transpiladores. Esses componentes, por sua vez, processam o Portugol como entrada textual.
Assim, os mecanismos de otimização dos motores JavaScript modernos contribuem para a viabilidade técnica da execução client-side nos cenários avaliados, sem que isso signifique compilação direta do Portugol pelo navegador ou superioridade automática em relação a outras arquiteturas.

2.4 Síntese do capítulo
A fundamentação apresentada neste capítulo sustenta as decisões metodológicas e técnicas descritas nos capítulos seguintes. O ensino de algoritmos, o Portugol, as IDEs educacionais e o histórico do Mapler contextualizam a motivação pedagógica. Os fundamentos de compiladores e interpretadores, como análise léxica, análise sintática, AST, ambiente de execução e Visitor, definem a base técnica do sistema. Por fim, a plataforma Web, com JavaScript moderno e arquitetura client-side, estabelece o ambiente de execução adotado. Juntos, esses três eixos compõem o referencial que embasa o desenvolvimento do Mapler Web.
