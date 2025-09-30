// __tests__/avancado.test.js

import { jest } from '@jest/globals';
import { Interpretador } from '../analisador/Interpretador.js';
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js';

// NOTA: Ajuste os caminhos ('../') se a sua estrutura de pastas for diferente.

/**
 * Nova função auxiliar para testar códigos que usam o comando 'ler'.
 * @param {string} codigo O código em Portugol a ser executado.
 * @param {string[]} entradas Um array de strings para simular as entradas do usuário.
 */
// __tests__/avancado.test.js (versão corrigida)

// ... (as importações continuam as mesmas) ...


// Em __tests__/avancado.test.js

// ... (as importações continuam as mesmas) ...

async function executarComEntrada(codigo, entradas = []) {
    let indiceEntrada = 0;
    const mockCallback = jest.fn();

    // Criamos um 'EventosService' com uma lógica especial para este teste
    const eventos = new EventosService((tipo, mensagem) => {
        mockCallback(tipo, mensagem); // Chamamos o nosso espião para registrar o evento

        // --- LÓGICA CORRIGIDA AQUI ---
        // Se o interpretador pedir uma entrada...
        if (tipo === "INPUT_SOLICITADO") {
            // ...nós pegamos a próxima resposta do nosso array de entradas...
            const proximaEntrada = entradas[indiceEntrada++];
            // ...e a entregamos diretamente para o 'resolverInput' do interpretador.
            if (interpretador.resolverInput) {
                interpretador.resolverInput(proximaEntrada);
            }
        }
    });

    const lexico = new AnalisadorLexico(eventos);
    const sintatico = new AnalisadorSintatico(eventos);
    const interpretador = new Interpretador(eventos);

    // Não precisamos mais simular o prompt global, pois estamos interceptando o evento.

    const tokens = lexico.scanTokens(codigo);
    const ast = sintatico.parse(tokens);
    await interpretador.interpretar(ast); // Agora, esta linha não vai mais travar.

    return mockCallback;
}

// ... (o resto do seu arquivo de teste 'describe' e 'it' continua igual) ...
// ... (o resto do seu arquivo de teste 'describe' e 'it' continua igual) ...

describe('Testes Avançados do Interpretador', () => {
    // Aqui adicionaremos nossos novos testes...
    // Adicione dentro do describe(...) em __tests__/avancado.test.js

it('deve ler a entrada do usuário e tomar uma decisão condicional', async () => {
    // Arrange
    const codigo = `
        variaveis
            senha: cadeia;
            senha_correta: cadeia;
        inicio
            senha_correta <- "12345";
            escrever "Digite a senha: ";
            ler senha;

            se senha = senha_correta entao
                escrever "Senha correta!";
            senao
                escrever "Senha incorreta!";
            fim se;
        fim.
    `;
    
    // Act: Executamos o código simulando que o usuário digitou "12345"
    const mockSaida = await executarComEntrada(codigo, ["12345"]);

    // Assert: Verificamos se a saída final foi "Senha correta!"
    // O toHaveLastBeenCalledWith verifica a última chamada ao 'escrever'.
    expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "Digite a senha: ");
    expect(mockSaida).toHaveBeenLastCalledWith("ESCREVER", "Senha correta!");

    // Vamos testar o caminho infeliz também
    const mockSaidaIncorreta = await executarComEntrada(codigo, ["senha_errada"]);
    expect(mockSaidaIncorreta).toHaveBeenLastCalledWith("ESCREVER", "Senha incorreta!");
});
// Adicione dentro do describe(...) em __tests__/avancado.test.js

it('deve definir e chamar um módulo que usa variáveis globais', async () => {
    // Arrange
    const codigo = `
        variaveis
            a, b: inteiro;
            somar: modulo;
        inicio
            a <- 10;
            b <- 5;
            somar;
        fim.

        modulo somar
            escrever a, "+", b, "=", a+b;
        fim modulo;
    `;

    // Act: Como este teste não usa 'ler', podemos usar a função sem o segundo parâmetro
    const mockSaida = await executarComEntrada(codigo);

    // Assert: O módulo deve ter sido chamado e impresso o resultado correto
    expect(mockSaida).toHaveBeenCalledTimes(1);
    expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "10+5=15");
});
// Em __tests__/avancado.test.js

// Substitua o teste "complexo" inteiro por este:
it('deve chamar um módulo que lê dados e executa uma lógica complexa', async () => {
    // Arrange
    const codigo = `
        variaveis
            verificar_idade: modulo;
            idade: inteiro; // A variável 'idade' é declarada no escopo principal
        inicio
            verificar_idade;
        fim.

        modulo verificar_idade
            // O corpo do módulo agora contém apenas comandos, sem 'variaveis' ou 'inicio'
            escrever "Qual sua idade?";
            ler idade;
            se idade >= 18 entao
                escrever "Maior de idade";
            senao
                escrever "Menor de idade";
            fim se;
        fim modulo;
    `;
    
    // Act: Simulamos que o usuário digita "25"
    const mockSaida = await executarComEntrada(codigo, ["25"]);

    // Assert
    expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "Qual sua idade?");
    expect(mockSaida).toHaveBeenLastCalledWith("ESCREVER", "Maior de idade");

    // Act 2: Testando o outro caminho
    const mockSaidaMenor = await executarComEntrada(codigo, ["17"]);
    // Assert 2
    expect(mockSaidaMenor).toHaveBeenLastCalledWith("ESCREVER", "Menor de idade");
});
});