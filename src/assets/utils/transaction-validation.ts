import type { Movimentacao } from './transaction';

export type DadosFormularioMovimentacao = {
  descricao: string;
  valor: string;
  tipo: Movimentacao['tipo'];
  data: string;
};

export type ErrosMovimentacao = {
  descricao?: string;
  valor?: string;
  tipo?: string;
  data?: string;
};

// Converte reais digitados para um número, mantendo no máximo dois centavos.
function converterValor(texto: string): number | null {
  const valor = texto.trim();
  const formatoAgrupado = /^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/;
  const formatoSimples = /^\d+(?:[.,]\d{1,2})?$/;

  let normalizado: string;
  if (formatoAgrupado.test(valor)) {
    normalizado = valor.replace(/\./g, '').replace(',', '.');
  } else if (formatoSimples.test(valor)) {
    normalizado = valor.replace(',', '.');
  } else {
    return null;
  }

  const [inteiro, fracao = ''] = normalizado.split('.');
  const centavos = Number(`${inteiro}${fracao.padEnd(2, '0')}`);

  if (!Number.isSafeInteger(centavos) || centavos <= 0) {
    return null;
  }

  return centavos / 100;
}

// Confere o calendário antes de converter DD/MM/AAAA para AAAA-MM-DD.
function converterData(texto: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) {
    return null;
  }

  const [, diaTexto, mesTexto, anoTexto] = partes;
  const dia = Number(diaTexto);
  const mes = Number(mesTexto);
  const ano = Number(anoTexto);
  const bissexto = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0);
  const diasPorMes = [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  if (ano < 1 || mes < 1 || mes > 12 || dia < 1 || dia > diasPorMes[mes - 1]) {
    return null;
  }

  return `${anoTexto}-${mesTexto}-${diaTexto}`;
}

export function validarDadosMovimentacao(dados: DadosFormularioMovimentacao): {
  erros: ErrosMovimentacao;
  movimentacao: Omit<Movimentacao, 'id'> | null;
} {
  const erros: ErrosMovimentacao = {};
  const descricao = dados.descricao.trim();
  const valor = converterValor(dados.valor);
  const data = converterData(dados.data);

  if (descricao === '') {
    erros.descricao = 'Informe uma descrição.';
  } else if (descricao.length > 120) {
    erros.descricao = 'Use no máximo 120 caracteres.';
  }

  if (dados.valor.trim() === '') {
    erros.valor = 'Informe o valor.';
  } else if (valor === null) {
    erros.valor = 'Informe um valor maior que zero, com até duas casas decimais.';
  }

  if (dados.tipo !== 'receita' && dados.tipo !== 'despesa') {
    erros.tipo = 'Escolha receita ou despesa.';
  }

  if (data === null) {
    erros.data = 'Informe uma data válida no formato DD/MM/AAAA.';
  }

  if (Object.keys(erros).length > 0 || valor === null || data === null) {
    return { erros, movimentacao: null };
  }

  return {
    erros,
    movimentacao: { descricao, valor, tipo: dados.tipo, data },
  };
}