import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Movimentacao } from '../utils/transaction';
import {
  adicionarMovimentacao,
  observarMovimentacoes,
  removerMovimentacao,
} from '../../services/transactions';

type MovimentacoesContextProps = {
  movimentacoes: Movimentacao[];
  carregandoMovimentacoes: boolean;
  erroMovimentacoes: string;
  removendoId: string | null;
  tentarNovamente: () => void;
  adicionar: (dados: Omit<Movimentacao, 'id'>) => Promise<void>;
  remover: (id: string) => Promise<void>;
};

type MovimentacoesProviderProps = {
  usuarioId: string;
  children: ReactNode;
};

const MovimentacoesContext = createContext<MovimentacoesContextProps | undefined>(undefined);

export function MovimentacoesProvider({ usuarioId, children }: MovimentacoesProviderProps) {
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [carregandoMovimentacoes, setCarregandoMovimentacoes] = useState(true);
  const [erroMovimentacoes, setErroMovimentacoes] = useState('');
  const [tentativaLeitura, setTentativaLeitura] = useState(0);
  const [removendoId, setRemovendoId] = useState<string | null>(null);
  const remocaoEmAndamento = useRef(false);

  useEffect(() => {
    let ativo = true;
    setMovimentacoes([]);
    setErroMovimentacoes('');
    setCarregandoMovimentacoes(true);

    const cancelarEscuta = observarMovimentacoes(
      usuarioId,
      (registros) => {
        if (!ativo) { return; }
        setMovimentacoes(registros);
        setErroMovimentacoes('');
        setCarregandoMovimentacoes(false);
      },
      () => {
        if (!ativo) { return; }
        setMovimentacoes([]);
        setErroMovimentacoes('Não foi possível carregar suas movimentações.');
        setCarregandoMovimentacoes(false);
      },
    );

    return () => {
      ativo = false;
      cancelarEscuta();
    };
  }, [usuarioId, tentativaLeitura]);

  const tentarNovamente = useCallback(() => {
    setTentativaLeitura((anterior) => anterior + 1);
  }, []);

  const adicionar = useCallback(async (dados: Omit<Movimentacao, 'id'>) => {
    await adicionarMovimentacao(usuarioId, dados);
  }, [usuarioId]);

  const remover = useCallback(async (id: string) => {
    if (remocaoEmAndamento.current) { return; }
    remocaoEmAndamento.current = true;
    setRemovendoId(id);
    try {
      await removerMovimentacao(usuarioId, id);
    } finally {
      remocaoEmAndamento.current = false;
      setRemovendoId(null);
    }
  }, [usuarioId]);

  const valor = useMemo(() => ({
    movimentacoes,
    carregandoMovimentacoes,
    erroMovimentacoes,
    removendoId,
    tentarNovamente,
    adicionar,
    remover,
  }), [
    movimentacoes,
    carregandoMovimentacoes,
    erroMovimentacoes,
    removendoId,
    tentarNovamente,
    adicionar,
    remover,
  ]);

  return (
    <MovimentacoesContext.Provider value={valor}>
      {children}
    </MovimentacoesContext.Provider>
  );
}

export function useMovimentacoes() {
  const contexto = useContext(MovimentacoesContext);
  if (contexto === undefined) {
    throw new Error('useMovimentacoes precisa estar dentro do MovimentacoesProvider.');
  }
  return contexto;
}