import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
} from '@react-native-firebase/firestore';
import type { Movimentacao } from '../assets/utils/transaction';

function conferirIdentificador(identificador: string): void {
  if (identificador.trim() === '' || identificador.includes('/')) {
    throw new Error('Identificador inválido.');
  }
}

function referenciaMovimentacoes(usuarioId: string) {
  conferirIdentificador(usuarioId);
  return collection(getFirestore(), 'usuarios', usuarioId, 'movimentacoes');
}

function lerMovimentacao(id: string, dados: Record<string, unknown>): Movimentacao {
  const { descricao, valor, tipo, data } = dados;

  if (
    typeof descricao !== 'string' || descricao.trim() === '' ||
    typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0 ||
    (tipo !== 'receita' && tipo !== 'despesa') ||
    typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    throw new Error('Uma movimentação do banco está em formato inválido.');
  }

  return { id, descricao, valor, tipo, data };
}

export function adicionarMovimentacao(
  usuarioId: string,
  dados: Omit<Movimentacao, 'id'>
) {
  return addDoc(referenciaMovimentacoes(usuarioId), dados);
}

export function observarMovimentacoes(
  usuarioId: string,
  aoReceber: (movimentacoes: Movimentacao[]) => void,
  aoFalhar: (erro: Error) => void
): () => void {
  return onSnapshot(
    referenciaMovimentacoes(usuarioId),
    (resultado) => {
      try {
        const movimentacoes = resultado.docs.map((documento) =>
          lerMovimentacao(documento.id, documento.data())
        );
        aoReceber(movimentacoes);
      } catch (erro) {
        aoFalhar(erro instanceof Error ? erro : new Error('Falha ao ler movimentações.'));
      }
    },
    aoFalhar
  );
}

export function removerMovimentacao(usuarioId: string, movimentacaoId: string) {
  conferirIdentificador(usuarioId);
  conferirIdentificador(movimentacaoId);
  const referencia = doc(
    getFirestore(),
    'usuarios',
    usuarioId,
    'movimentacoes',
    movimentacaoId
  );
  return deleteDoc(referencia);
}