import { jest } from '@jest/globals';
import { Interpretador } from '../analisador/Interpretador.js';
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js';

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
        const erros = mockCallback.mock.calls.filter(call => call[0] === 'ERRO');
        console.error("Erros do Parser no teste:", JSON.stringify(erros, null, 2));
        throw new Error("O Parser falhou e retornou uma AST nula.");
    }
    
    await interpretador.interpretar(ast);
    return mockCallback;
}

describe('Testes Avançados do Interpretador', () => {

    it('deve definir e chamar um módulo que usa variáveis globais', async () => {
        const codigo = `
            variaveis
                somar: modulo; a, b: inteiro;
            inicio
                a <- 10; b <- 5;
                somar;
            fim.
            modulo somar
            inicio
                escrever a+b;
            fim modulo; // <--- CORREÇÃO: 'fim modulo'
        `;
        const mockSaida = await executarComEntrada(codigo);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "15");
    });

    it('deve chamar um módulo que lê dados e executa uma lógica complexa', async () => {
        const codigo = `
            variaveis
                verificar_idade: modulo;
                idade: inteiro;
            inicio
                verificar_idade;
            fim.
            modulo verificar_idade
            inicio
                escrever "Qual sua idade?";
                ler idade;
                se idade >= 18 entao
                    escrever "Maior de idade";
                senao
                    escrever "Menor de idade";
                fim se;
            fim modulo; // <--- CORREÇÃO: 'fim modulo'
        `;
        const mockSaida = await executarComEntrada(codigo, ["25"]);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "Qual sua idade?");
        expect(mockSaida).toHaveBeenLastCalledWith("ESCREVER", "Maior de idade");
    });
});