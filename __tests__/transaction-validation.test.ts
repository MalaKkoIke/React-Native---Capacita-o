import { validarDadosMovimentacao } from '../src/assets/utils/transaction-validation';

const formulario = {
  descricao: '  Supermercado  ',
  valor: '125,90',
  tipo: 'despesa' as const,
  data: '17/12/2026',
};

describe('validação de movimentações', () => {
  it('converte os dados do formulário para a estrutura usada pelo dashboard', () => {
    expect(validarDadosMovimentacao(formulario)).toEqual({
      erros: {},
      movimentacao: {
        descricao: 'Supermercado',
        valor: 125.9,
        tipo: 'despesa',
        data: '2026-12-17',
      },
    });
  });

  it.each([
    ['1.234,56', 1234.56],
    ['1234.56', 1234.56],
    ['1.234', 1234],
    ['0,01', 0.01],
    ['100', 100],
    ['12,5', 12.5],
  ])('converte o valor %s para %s', (valor, esperado) => {
    expect(validarDadosMovimentacao({ ...formulario, valor }).movimentacao?.valor).toBe(esperado);
  });

  it.each(['', '0', '-10', '1,234', '12abc', '1e3', 'Infinity', '9999999999999999999']) (
    'impede o cadastro com valor inválido %s',
    (valor) => {
      const resultado = validarDadosMovimentacao({ ...formulario, valor });
      expect(resultado.movimentacao).toBeNull();
      expect(resultado.erros.valor).toBeTruthy();
    },
  );

  it.each(['31/04/2026', '29/02/2026', '29/02/1900', '00/12/2026', '17/13/2026', '17/12/0000', '2026-12-17']) (
    'rejeita a data inválida %s',
    (data) => {
      const resultado = validarDadosMovimentacao({ ...formulario, data });
      expect(resultado.movimentacao).toBeNull();
      expect(resultado.erros.data).toBeTruthy();
    },
  );

  it.each(['29/02/2028', '29/02/2000'])('aceita o dia bissexto %s', (data) => {
    expect(validarDadosMovimentacao({ ...formulario, data }).movimentacao).not.toBeNull();
  });

  it('aponta todos os campos inválidos sem gerar uma movimentação', () => {
    const resultado = validarDadosMovimentacao({
      ...formulario,
      descricao: '   ',
      valor: '',
      data: '',
    });
    expect(resultado.movimentacao).toBeNull();
    expect(Object.keys(resultado.erros).sort()).toEqual(['data', 'descricao', 'valor']);
  });

  it('rejeita descrições acima do limite', () => {
    const resultado = validarDadosMovimentacao({ ...formulario, descricao: 'a'.repeat(121) });
    expect(resultado.movimentacao).toBeNull();
    expect(resultado.erros.descricao).toBeTruthy();
  });
});