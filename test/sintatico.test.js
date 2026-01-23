import { AnalisadorLexico } from '../lexico.js';
import { AnalisadorSintatico } from '../sintatico.js';
import * as Decl from '../declaracao.js';
import { TiposToken } from '../tiposToken.js';
import { EventosService } from '../eventosService.js';

describe('AnalisadorSintatico', () => {

  const eventos = new EventosService();
  const lexico = new AnalisadorLexico(eventos);
  const sintatico = new AnalisadorSintatico(eventos);

  it('deve parsear uma declaracao de variavel simples corretamente', () => {
    const codigo = `
        variaveis
            idade: inteiro;
        inicio
        fim.
    `;
    const tokens = lexico.scanTokens(codigo);
    const ast = sintatico.parse(tokens);

    expect(ast).toBeDefined();
    expect(ast.variaveis.length).toBeGreaterThan(0);
    const declaracaoDeVariaveis = ast.variaveis[0];
    expect(declaracaoDeVariaveis).toBeInstanceOf(Decl.VarDeclaracoes);
    const variavelNode = declaracaoDeVariaveis.variaveis[0];
    expect(variavelNode.nome.lexema).toBe('idade');
    expect(variavelNode.tipoDado.tipo).toBe(TiposToken.TIPO_INTEIRO);
  });

  it('deve parsear uma declaracao de matriz corretamente', () => {
    const codigo = `
        variaveis
            grade: vetor[3, 2] de inteiro;
        inicio
        fim.
    `;
    const tokens = lexico.scanTokens(codigo);
    const ast = sintatico.parse(tokens);

    expect(ast).toBeDefined();
    const declaracaoDeVariaveis = ast.variaveis[0];
    const variavelNode = declaracaoDeVariaveis.variaveis[0];
    expect(variavelNode).toBeInstanceOf(Decl.Var);
    expect(variavelNode.nome.lexema).toBe('grade');
    expect(variavelNode.dimensoes).toEqual([3, 2]);
  });

  it('deve parsear um programa com um módulo e separar corpo e módulos na AST', () => {
    const codigo = `
        variaveis
            a: inteiro;
            somar: modulo;
        inicio
            a <- 1;
            somar;
        fim.
        modulo somar
        inicio
            escrever a;
        fim modulo; // <--- CORREÇÃO: 'fim modulo' é obrigatório
    `;
    
    const tokens = lexico.scanTokens(codigo);
    const ast = sintatico.parse(tokens);

    // Se a AST for nula, o teste falha aqui com uma mensagem clara
    expect(ast).not.toBeNull(); 

    expect(ast.variaveis.length).toBe(2); 
    expect(ast.corpo.length).toBe(2);
    expect(ast.modulos.length).toBe(1);
    
    const moduloNode = ast.modulos[0];
    expect(moduloNode.nome.lexema).toBe('somar');
    expect(moduloNode.corpo.declaracoes.length).toBeGreaterThan(0); 
  });
});