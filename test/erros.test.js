import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { EventosService } from '../eventosService.js'; 

describe('Analisador Sintático - Tratamento de Erros', () => {

    it('deve lançar um erro para um ponto e vírgula ausente', () => {
        // Arrange
        const codigoComErro = `
        variaveis
            a: inteiro
        inicio
            escrever a;
        fim.
    `;

       // Crie uma instância do EventosService, mesmo que não a usemos diretamente no teste
    const eventos = new EventosService();
    const lexico = new AnalisadorLexico(eventos);
    const sintatico = new AnalisadorSintatico(eventos);

    // Act & Assert
    const acao = () => {
        const tokens = lexico.scanTokens(codigoComErro);
        sintatico.parse(tokens);
    };

    expect(acao).toThrow('Esperado ";" no final da declaracao.');
});

});