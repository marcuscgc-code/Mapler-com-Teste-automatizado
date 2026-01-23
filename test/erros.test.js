// __tests__/erros.test.js (CORRIGIDO)

import { jest } from '@jest/globals';
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js';

describe('Analisador Sintático - Tratamento de Erros', () => {

    it('deve retornar null e notificar um erro para um ponto e vírgula ausente', () => {
        // Arrange
        const codigoComErro = `
            variaveis
                a: inteiro
            inicio
                escrever a;
            fim.
        `; 
        
        // Criamos um "espião" para o callback do serviço de eventos
        const mockCallback = jest.fn();
        const eventos = new EventosService(mockCallback);
        const lexico = new AnalisadorLexico(eventos);
        const sintatico = new AnalisadorSintatico(eventos);

        // Act
        const tokens = lexico.scanTokens(codigoComErro);
        const ast = sintatico.parse(tokens); // Ação que deve resultar em erro

        // Assert
        // 1. Verificamos se o parser retornou null
        expect(ast).toBeNull();
        
        // 2. CORREÇÃO PRINCIPAL:
        // O parser agora envia um OBJETO com { linha, mensagem }.
        // O teste verifica se o segundo argumento contém a propriedade 'mensagem' 
        // e se essa mensagem contém o texto esperado.
        expect(mockCallback).toHaveBeenCalledWith(
            'ERRO', 
            expect.objectContaining({
                mensagem: expect.stringContaining('Esperado ";"')
            })
        );
    });
});