import { jest } from '@jest/globals';
import { Interpretador } from '../analisador/Interpretador.js';
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js';

async function executarCodigo(codigo) {
    const mockCallback = jest.fn();
    const eventos = new EventosService(mockCallback);
    const lexico = new AnalisadorLexico(eventos);
    const sintatico = new AnalisadorSintatico(eventos);
    const interpretador = new Interpretador(eventos);

    const tokens = lexico.scanTokens(codigo);
    const ast = sintatico.parse(tokens);
    
    if (!ast) throw new Error("Erro de Sintaxe no Teste (AST Nula)");

    await interpretador.interpretar(ast);

    return mockCallback;
}

describe('Interpretador - Banco de Testes Automatizado', () => {

    it('Teste 1: Deve lidar com tipos de dados e operações corretamente', async () => {
        const codigo = `
            variaveis
                resultado: inteiro;
            inicio
                resultado <- 5 + 2 * 3; 
                escrever "Resultado: ", resultado;
            fim.
        `;
        const mockSaida = await executarCodigo(codigo);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "Resultado: 11");
    });

    it('Teste 2: Deve executar a estrutura SE/SENAO corretamente', async () => {
        const codigo = `
            variaveis media: real;
            inicio
                media <- 5.0;
                se media >= 7.0 entao
                    escrever "APROVADO";
                senao
                    escrever "REPROVADO";
                fim se;
            fim.
        `;
        const mockSaida = await executarCodigo(codigo);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "REPROVADO");
    });

    it('Teste 3: Deve executar o laço ENQUANTO corretamente', async () => {
        const codigo = `
            variaveis contador: inteiro;
            inicio
                contador <- 1;
                enquanto contador <= 3 faca
                    escrever "C: ", contador;
                    contador <- contador + 1;
                fim enquanto;
            fim.
        `;
        const mockSaida = await executarCodigo(codigo);
        expect(mockSaida).toHaveBeenCalledTimes(3);
        expect(mockSaida).toHaveBeenNthCalledWith(1, "ESCREVER", "C: 1");
        expect(mockSaida).toHaveBeenNthCalledWith(2, "ESCREVER", "C: 2");
        expect(mockSaida).toHaveBeenNthCalledWith(3, "ESCREVER", "C: 3");
    });

    it('Teste 6: Deve atribuir e acessar vetores (1D) corretamente', async () => {
        const codigo = `
            variaveis notas: vetor[4] de real; i: inteiro;
            inicio
                // CORREÇÃO: 1 ate 4
                para i de 1 ate 4 faca
                    notas[i] <- i + 5.0;
                fim para;
                escrever notas[3]; 
            fim.
        `;
        // i=3 -> 3+5 = 8
        const mockSaida = await executarCodigo(codigo);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "8");
    });

    it('Teste 7: Deve executar Módulos (Procedures) corretamente', async () => {
        const codigo = `
            variaveis 
                msg: cadeia;
                imprimir: modulo;
            inicio
                msg <- "Ola Mundo";
                imprimir;
            fim.

            modulo imprimir
            inicio
                escrever msg;
            fim modulo; // <--- CORREÇÃO: 'fim modulo'
        `;
        const mockSaida = await executarCodigo(codigo);
        expect(mockSaida).toHaveBeenCalledWith("ESCREVER", "Ola Mundo");
    });
});