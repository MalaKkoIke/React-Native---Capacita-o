import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { MovimentacoesProvider, useMovimentacoes } from '../src/assets/contexts/transactions-context';
import { adicionarMovimentacao, observarMovimentacoes, removerMovimentacao } from '../src/services/transactions';

jest.mock('../src/services/transactions', () => ({
  adicionarMovimentacao: jest.fn(),
  observarMovimentacoes: jest.fn(),
  removerMovimentacao: jest.fn(),
}));

jest.setTimeout(20000);
let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
let valores: Record<string, ReturnType<typeof useMovimentacoes>>;
const cancelar = jest.fn();
const dados = { descricao: 'Mercado', valor: 25.5, tipo: 'despesa' as const, data: '2026-12-17' };

function Consumidor({ nome }: { nome: string }) {
  valores[nome] = useMovimentacoes();
  return null;
}

function arvore(usuarioId: string, mostrarHistorico = true) {
  return (
    <MovimentacoesProvider key={usuarioId} usuarioId={usuarioId}>
      <Consumidor nome="inicio" />
      {mostrarHistorico && <Consumidor nome="historico" />}
    </MovimentacoesProvider>
  );
}

async function montar(usuarioId = 'conta-A', mostrarHistorico = true) {
  await act(async () => { renderer = ReactTestRenderer.create(arvore(usuarioId, mostrarHistorico)); });
}

beforeEach(() => {
  jest.clearAllMocks();
  valores = {};
  (observarMovimentacoes as jest.Mock).mockReturnValue(cancelar);
  (adicionarMovimentacao as jest.Mock).mockResolvedValue(undefined);
  (removerMovimentacao as jest.Mock).mockResolvedValue(undefined);
});

afterEach(() => {
  if (renderer) { act(() => renderer?.unmount()); renderer = undefined; }
});

describe('dados compartilhados entre as abas', () => {
  it('mantém uma única escuta ao abrir a segunda aba e entrega a mesma lista às duas', async () => {
    await montar('conta-A', false);
    const receber = (observarMovimentacoes as jest.Mock).mock.calls[0][1];
    act(() => receber([{ ...dados, id: 'registro-1' }]));

    await act(async () => { renderer?.update(arvore('conta-A', true)); });
    expect(observarMovimentacoes).toHaveBeenCalledTimes(1);
    expect(valores.inicio.movimentacoes).toBe(valores.historico.movimentacoes);
    expect(valores.historico.movimentacoes).toEqual([{ ...dados, id: 'registro-1' }]);
    expect(valores.inicio.carregandoMovimentacoes).toBe(false);
  });

  it('descarta a lista e cancela a escuta antiga ao trocar de conta', async () => {
    await montar();
    const receberAntigo = (observarMovimentacoes as jest.Mock).mock.calls[0][1];
    act(() => receberAntigo([{ ...dados, id: 'registro-A' }]));

    await act(async () => { renderer?.update(arvore('conta-B')); });
    expect(cancelar).toHaveBeenCalledTimes(1);
    expect((observarMovimentacoes as jest.Mock).mock.calls[1][0]).toBe('conta-B');
    expect(valores.inicio.movimentacoes).toEqual([]);
    expect(valores.inicio.carregandoMovimentacoes).toBe(true);

    act(() => receberAntigo([{ ...dados, id: 'resposta-atrasada-da-conta-A' }]));
    expect(valores.historico.movimentacoes).toEqual([]);
  });

  it('compartilha falhas e reinicia a escuta quando uma aba solicita nova tentativa', async () => {
    await montar();
    const falhar = (observarMovimentacoes as jest.Mock).mock.calls[0][2];
    act(() => falhar(new Error('Falha de leitura')));
    expect(valores.inicio.erroMovimentacoes).not.toBe('');
    expect(valores.historico.erroMovimentacoes).toBe(valores.inicio.erroMovimentacoes);
    expect(valores.inicio.movimentacoes).toEqual([]);

    act(() => valores.historico.tentarNovamente());
    expect(cancelar).toHaveBeenCalledTimes(1);
    expect(observarMovimentacoes).toHaveBeenCalledTimes(2);
    expect(valores.inicio.carregandoMovimentacoes).toBe(true);
    expect(valores.inicio.erroMovimentacoes).toBe('');
  });

  it('salva pela conta correta e deixa a escuta alimentar a lista sem duplicar registros', async () => {
    await montar();
    await act(async () => { await valores.historico.adicionar(dados); });
    expect(adicionarMovimentacao).toHaveBeenCalledWith('conta-A', dados);
    expect(valores.inicio.movimentacoes).toEqual([]);

    act(() => (observarMovimentacoes as jest.Mock).mock.calls[0][1]([{ ...dados, id: 'novo' }]));
    expect(valores.inicio.movimentacoes).toHaveLength(1);
    expect(valores.historico.movimentacoes).toHaveLength(1);
  });

  it('impede exclusões duplicadas mesmo quando solicitadas por consumidores diferentes', async () => {
    let concluir!: () => void;
    const resposta = new Promise<void>((resolve) => { concluir = resolve; });
    (removerMovimentacao as jest.Mock).mockReturnValueOnce(resposta);
    await montar();
    let tentativa!: Promise<void>;
    act(() => { tentativa = valores.inicio.remover('registro-1'); });
    expect(valores.historico.removendoId).toBe('registro-1');
    act(() => { void valores.historico.remover('registro-1'); });
    expect(removerMovimentacao).toHaveBeenCalledTimes(1);
    await act(async () => { concluir(); await tentativa; });
    expect(valores.inicio.removendoId).toBeNull();
  });

  it('libera a exclusão para nova tentativa após uma falha', async () => {
    const erro = new Error('Exclusão recusada');
    (removerMovimentacao as jest.Mock).mockRejectedValueOnce(erro);
    await montar();
    await act(async () => { await expect(valores.inicio.remover('registro-1')).rejects.toBe(erro); });
    expect(valores.historico.removendoId).toBeNull();
    await act(async () => { await valores.historico.remover('registro-1'); });
    expect(removerMovimentacao).toHaveBeenCalledTimes(2);
  });

  it('encerra a escuta ao desmontar a área logada', async () => {
    await montar();
    act(() => renderer?.unmount());
    renderer = undefined;
    expect(cancelar).toHaveBeenCalledTimes(1);
  });
});