// __tests__/avancado.test.js (VERSÃO DE DEPURAÇÃO)

import { jest } from '@jest/globals';
import { Interpretador } from '../analisador/Interpretador.js';
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js';

// Em __tests__/avancado.test.js

async function executarComEntrada(codigo, entradas = []) {
    let indiceEntrada = 0;
    const mockCallback = jest.fn();
    let interpretador; // Definido aqui para estar acessível no callback

    const eventos = new EventosService((tipo, mensagem) => {
        mockCallback(tipo, mensagem); // Registra todos os eventos para o teste

        // Se o interpretador pedir uma entrada...
        if (tipo === "INPUT_SOLICITADO") {
            // ...nós pegamos a próxima resposta do nosso array de entradas...
            const proximaEntrada = entradas[indiceEntrada++];
            // ...e a entregamos de forma assíncrona para o 'resolverInput' do interpretador.
            if (interpretador && interpretador.resolverInput) {
                // Usar setImmediate para garantir que a resolução aconteça no próximo tick
                setImmediate(() => {
                    interpretador.resolverInput(proximaEntrada);
                });
            }
        }
    });

    const lexico = new AnalisadorLexico(eventos);
    const sintatico = new AnalisadorSintatico(eventos);
    interpretador = new Interpretador(eventos); // A instância é criada aqui

    const tokens = lexico.scanTokens(codigo);
    const ast = sintatico.parse(tokens);
    
    if (!ast) {
        throw new Error("O Parser falhou e retornou uma AST nula, verifique o código-fonte do teste.");
    }
    
    // Esta chamada agora não vai mais travar
    await interpretador.interpretar(ast);

    return mockCallback;
}

describe('Testes Avançados do Interpretador', () => {
    // Este primeiro teste, que não usa LER, deve passar.
    it('deve definir e chamar um módulo que usa variáveis globais', async () => {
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
        const mockSaida = await executarComEntrada(codigo);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "10+5=15");
    });

    // Este teste ainda deve falhar, mas agora com logs detalhados
    it('deve chamar um módulo que lê dados e executa uma lógica complexa', async () => {
        const codigo = `
            variaveis
                verificar_idade: modulo;
                idade: inteiro;
            inicio
                verificar_idade;
            fim.
            modulo verificar_idade
                escrever "Qual sua idade?";
                ler idade;
                se idade >= 18 entao
                    escrever "Maior de idade";
                senao
                    escrever "Menor de idade";
                fim se;
            fim modulo;
        `;
        const mockSaida = await executarComEntrada(codigo, ["25"]);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "Qual sua idade?");
        expect(mockSaida).toHaveBeenLastCalledWith("ESCREVER", "Maior de idade");
    });
});