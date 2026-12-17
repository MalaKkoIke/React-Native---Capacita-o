import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Modal } from 'react-native';
import { TransactionModal } from '../src/components/TransactionModal';
import { InputField } from '../src/components/InputField';
import type { Movimentacao } from '../src/assets/utils/transaction';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));

jest.setTimeout(20000);

let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

function raiz() {
  if (!renderer) {
    throw new Error('O modal de teste não foi montado.');
  }
  return renderer.root;
}

async function montar(
  onSalvar: (dados: Omit<Movimentacao, 'id'>) => Promise<void>,
  onFechar = jest.fn(),
) {
  await act(async () => {
    renderer = ReactTestRenderer.create(
      <TransactionModal onSalvar={onSalvar} onFechar={onFechar} />,
    );
  });

  act(() => {
    for (const [label, valor] of [
      ['Valor (R$)', '25,50'],
      ['Descrição', 'Mercado'],
      ['Data', '17/12/2026'],
    ]) {
      const campo = raiz().findAllByType(InputField).find((item) => item.props.label === label);
      if (!campo) {
        throw new Error(`Campo não encontrado: ${label}`);
      }
      campo.props.onChangeText(valor);
    }
  });
}

function botaoSalvar() {
  const botao = raiz().findAll((item) =>
    item.props.accessibilityLabel === 'Salvar movimentação' &&
    typeof item.props.onPress === 'function',
  )[0];
  if (!botao) {
    throw new Error('Botão Salvar não encontrado.');
  }
  return botao;
}

afterEach(() => {
  if (renderer) {
    act(() => renderer?.unmount());
    renderer = undefined;
  }
});

describe('salvamento assíncrono no modal', () => {
  it('envia os dados validados e aguarda a resposta sem permitir envios duplicados', async () => {
    let concluir!: () => void;
    const resposta = new Promise<void>((resolve) => { concluir = resolve; });
    const onSalvar = jest.fn(() => resposta);
    const onFechar = jest.fn();
    await montar(onSalvar, onFechar);

    let tentativa!: Promise<void>;
    act(() => { tentativa = botaoSalvar().props.onPress(); });

    expect(onSalvar).toHaveBeenCalledWith({
      descricao: 'Mercado',
      valor: 25.5,
      tipo: 'despesa',
      data: '2026-12-17',
    });
    expect(botaoSalvar().props.disabled).toBe(true);
    expect(botaoSalvar().props.accessibilityState.busy).toBe(true);

    act(() => {
      void botaoSalvar().props.onPress();
      raiz().findByType(Modal).props.onRequestClose();
    });
    expect(onSalvar).toHaveBeenCalledTimes(1);
    expect(onFechar).not.toHaveBeenCalled();

    await act(async () => { concluir(); await tentativa; });
    expect(botaoSalvar().props.disabled).toBe(false);
  });

  it('mantém os campos após falha e permite tentar novamente', async () => {
    const onSalvar = jest.fn()
      .mockRejectedValueOnce(new Error('Falha de gravação'))
      .mockResolvedValueOnce(undefined);
    await montar(onSalvar);

    await act(async () => { await botaoSalvar().props.onPress(); });

    expect(raiz().findAllByType(InputField).find((item) => item.props.label === 'Descrição')?.props.value)
      .toBe('Mercado');
    expect(raiz().findAllByType(InputField).find((item) => item.props.label === 'Valor (R$)')?.props.value)
      .toBe('25,50');
    expect(raiz().findAllByProps({ accessibilityLiveRegion: 'polite' })[0].props.children)
      .toBe('Não foi possível salvar. Tente novamente.');
    expect(botaoSalvar().props.disabled).toBe(false);

    await act(async () => { await botaoSalvar().props.onPress(); });
    expect(onSalvar).toHaveBeenCalledTimes(2);
    expect(raiz().findAllByProps({ accessibilityLiveRegion: 'polite' })).toHaveLength(0);
  });
});