// __tests__/avancado.test.js (VERSÃO FINAL DE DEPURAÇÃO)

import { jest } from '@jest/globals';
import { Interpretador } from '../analisador/Interpretador.js';
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js';

// NOTA: Ajuste os caminhos ('../') se a sua estrutura de pastas for diferente.

// __tests__/avancado.test.js (VERSÃO FINAL COM A CORREÇÃO DE TIMING)

// ... (as importações e a primeira parte da função continuam iguais) ...

async function executarComEntrada(codigo, entradas = []) {
    let indiceEntrada = 0;
    const mockCallback = jest.fn();
    let interpretador; 

    const eventos = new EventosService((tipo, mensagem) => {
        mockCallback(tipo, mensagem);
        if (tipo === "INPUT_SOLICITADO") {
            const proximaEntrada = entradas[indiceEntrada++];
            if (interpretador && interpretador.resolverInput) {
                interpretador.resolverInput(proximaEntrada);
            }
        }
    });

    const lexico = new AnalisadorLexico(eventos);
    const sintatico = new AnalisadorSintatico(eventos);
    interpretador = new Interpretador(eventos);

    const tokens = lexico.scanTokens(codigo);
    const ast = sintatico.parse(tokens);
    
    if (!ast) {
        throw new Error("O Parser falhou e retornou uma AST nula.");
    }
    
    await interpretador.interpretar(ast);

    // --- LINHA ADICIONADA AQUI ---
    // Força o teste a esperar o próximo ciclo de eventos, garantindo que
    // qualquer promessa resolvida (como a do 'ler') tenha tempo de ser executada.
    await new Promise(resolve => setImmediate(resolve));

    return mockCallback;
}

// ... (o resto do arquivo 'describe' e 'it' continua exatamente igual) ...
describe('Testes Avançados do Interpretador', () => {
    
    // Este teste deve passar e nos mostrar que a estrutura base está OK.
    it('deve definir e chamar um módulo que usa variáveis globais', async () => {
        const codigo = `
            variaveis
                somar: modulo; a, b: inteiro;
            inicio
                a <- 10; b <- 5;
                somar;
            fim.
            modulo somar
            //25/11/2025
            inicio
                escrever a+b;
            fim modulo;
        `;
        const mockSaida = await executarComEntrada(codigo);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "15");
    });

    // Este teste é o que está falhando. Agora ele nos dará logs detalhados.
    it('deve chamar um módulo que lê dados e executa uma lógica complexa', async () => {
        const codigo = `
            variaveis
                verificar_idade: modulo;
                idade: inteiro;
            inicio
                verificar_idade;
            fim.
            modulo verificar_idade
            //25/11/2025
            inicio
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