// __tests__/mapler.test.js

// Importe todas as ferramentas que você construiu
import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import { Interpretador } from '../analisador/Interpretador.js';
import { TranspiladorJavaScript } from '../TranspiladorJS.js';
import { TranspiladorPython } from '../TranspiladorPython.js';
import { EventosService } from '../eventosService.js';

// NOTA: Ajuste os caminhos ('../') conforme a estrutura de pastas do seu projeto!

describe('Sistema Mapler Completo', () => {

    it('deve interpretar e transpilar um código simples corretamente', async () => {
        // 1. Arrange (Preparação)
        const codigoPortugol = `
            variaveis
                n: inteiro;
            inicio
                n <- 10;
                n <- n + 5;
                escrever n;
            fim
        `;

        // -- Prepara o ambiente de teste --
        const lexico = new AnalisadorLexico();
        const sintatico = new AnalisadorSintatico();
        
        let saidaInterpretador = '';
        const eventosService = new EventosService((tipo, mensagem) => {
            if (tipo === "ESCREVER") {
                saidaInterpretador += mensagem;
            }
        });
        const interpretador = new Interpretador(eventosService);
        const transpiladorJS = new TranspiladorJavaScript();
        const transpiladorPython = new TranspiladorPython();

        // 2. Act (Execução)
        const tokens = lexico.scanTokens(codigoPortugol);
        const ast = sintatico.parse(tokens);
        await interpretador.interpretar(ast);
        const codigoJS = transpiladorJS.transpilar(ast);
        const codigoPython = transpiladorPython.transpilar(ast);
        
        // 3. Assert (Verificação)
        
        // Verifica a saída do Interpretador
        expect(saidaInterpretador).toBe("15");

        // Verifica a saída do Transpilador para JavaScript
        const codigoJSEsperado = 
`let n;
n = 10;
n = (n + 5);
console.log(n);
`;
        expect(codigoJS.trim()).toBe(codigoJSEsperado.trim());

        // Verifica a saída do Transpilador para Python
        const codigoPythonEsperado = 
`n = None
n = 10
n = (n + 5)
print(n)
`;
        expect(codigoPython.trim()).toBe(codigoPythonEsperado.trim());
    });
});