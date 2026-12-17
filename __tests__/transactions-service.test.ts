import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
} from '@react-native-firebase/firestore';
import {
  adicionarMovimentacao,
  observarMovimentacoes,
  removerMovimentacao,
} from '../src/services/transactions';

jest.mock('@react-native-firebase/firestore', () => ({
  addDoc: jest.fn(),
  collection: jest.fn(),
  deleteDoc: jest.fn(),
  doc: jest.fn(),
  getFirestore: jest.fn(),
  onSnapshot: jest.fn(),
}));

const banco = { nome: 'banco-de-teste' };
const referencia = { caminho: 'referencia-de-teste' };
const dados = {
  descricao: 'Mercado',
  valor: 25.5,
  tipo: 'despesa' as const,
  data: '2026-12-17',
};

beforeEach(() => {
  jest.clearAllMocks();
  (getFirestore as jest.Mock).mockReturnValue(banco);
  (collection as jest.Mock).mockReturnValue(referencia);
  (doc as jest.Mock).mockReturnValue(referencia);
});

describe('serviço de movimentações por usuário', () => {
  it('salva no caminho do usuário e retorna o identificador do banco', async () => {
    (addDoc as jest.Mock).mockResolvedValueOnce({ id: 'registro-novo' });
    await expect(adicionarMovimentacao('conta-A', dados)).resolves.toEqual({ id: 'registro-novo' });
    expect(collection).toHaveBeenCalledWith(banco, 'usuarios', 'conta-A', 'movimentacoes');
    expect(addDoc).toHaveBeenCalledWith(referencia, dados);
  });

  it('propaga falhas de gravação para o formulário tratar', async () => {
    const erro = new Error('Gravação recusada');
    (addDoc as jest.Mock).mockRejectedValueOnce(erro);
    await expect(adicionarMovimentacao('conta-A', dados)).rejects.toBe(erro);
  });

  it('observa apenas a coleção da conta e disponibiliza o cancelamento da escuta', () => {
    const cancelar = jest.fn();
    const aoReceber = jest.fn();
    const aoFalhar = jest.fn();
    (onSnapshot as jest.Mock).mockReturnValueOnce(cancelar);

    const encerrar = observarMovimentacoes('conta-B', aoReceber, aoFalhar);
    expect(collection).toHaveBeenCalledWith(banco, 'usuarios', 'conta-B', 'movimentacoes');
    expect(encerrar).toBe(cancelar);

    const receberSnapshot = (onSnapshot as jest.Mock).mock.calls[0][1];
    receberSnapshot({ docs: [{ id: 'registro-real', data: () => ({ ...dados, id: 'id-ignorado' }) }] });
    expect(aoReceber).toHaveBeenLastCalledWith([{ ...dados, id: 'registro-real' }]);

    receberSnapshot({ docs: [] });
    expect(aoReceber).toHaveBeenLastCalledWith([]);
    expect(aoFalhar).not.toHaveBeenCalled();

    encerrar();
    expect(cancelar).toHaveBeenCalledTimes(1);
  });

  it('não transforma dados inválidos do banco em totais do dashboard', () => {
    const aoReceber = jest.fn();
    const aoFalhar = jest.fn();
    observarMovimentacoes('conta-A', aoReceber, aoFalhar);
    const receberSnapshot = (onSnapshot as jest.Mock).mock.calls[0][1];
    receberSnapshot({ docs: [{ id: 'registro-invalido', data: () => ({ ...dados, valor: 'texto' }) }] });
    expect(aoReceber).not.toHaveBeenCalled();
    expect(aoFalhar).toHaveBeenCalledWith(expect.any(Error));
  });

  it('encaminha erros da escuta para o tratamento da Home', () => {
    const aoFalhar = jest.fn();
    observarMovimentacoes('conta-A', jest.fn(), aoFalhar);
    const erro = new Error('Leitura recusada');
    (onSnapshot as jest.Mock).mock.calls[0][2](erro);
    expect(aoFalhar).toHaveBeenCalledWith(erro);
  });

  it('exclui somente o documento solicitado dentro da conta informada', async () => {
    (deleteDoc as jest.Mock).mockResolvedValueOnce(undefined);
    await removerMovimentacao('conta-A', 'registro-aluguel');
    expect(doc).toHaveBeenCalledWith(banco, 'usuarios', 'conta-A', 'movimentacoes', 'registro-aluguel');
    expect(deleteDoc).toHaveBeenCalledWith(referencia);
  });

  it('propaga falhas de exclusão para a Home informar ao usuário', async () => {
    const erro = new Error('Exclusão recusada');
    (deleteDoc as jest.Mock).mockRejectedValueOnce(erro);
    await expect(removerMovimentacao('conta-A', 'registro-aluguel')).rejects.toBe(erro);
  });

  it('recusa identificadores vazios ou com separadores de caminho', () => {
    expect(() => adicionarMovimentacao('', dados)).toThrow('Identificador inválido.');
    expect(() => observarMovimentacoes('conta-A/outra', jest.fn(), jest.fn())).toThrow();
    expect(() => removerMovimentacao('conta-A', '../registro')).toThrow();
    expect(addDoc).not.toHaveBeenCalled();
    expect(deleteDoc).not.toHaveBeenCalled();
    expect(onSnapshot).not.toHaveBeenCalled();
  });
});