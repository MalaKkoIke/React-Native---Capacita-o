import { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useScrollToTop } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMovimentacoes } from '../assets/contexts/transactions-context';
import type { Movimentacao } from '../assets/utils/transaction';
import { TransactionListItem, TransactionSeparator } from '../components/TransactionListItem';
import { TransactionListEmpty } from '../components/TransactionListEmpty';
import { TransactionModal } from '../components/TransactionModal';
import { viewGradient } from '../styles/main-styles';
import { homeStyles } from '../styles/home-styles';
import { transactionsStyles as styles } from '../styles/transactions-styles';

type FiltroTipo = 'todos' | Movimentacao['tipo'];
const filtros: { valor: FiltroTipo; titulo: string }[] = [
  { valor: 'todos', titulo: 'Todos' },
  { valor: 'receita', titulo: 'Receitas' },
  { valor: 'despesa', titulo: 'Despesas' },
];

export function TransactionsScreen() {
  const { movimentacoes, carregandoMovimentacoes, erroMovimentacoes, adicionar, removendoId } = useMovimentacoes();
  const [filtro, setFiltro] = useState<FiltroTipo>('todos');
  const [modalVisivel, setModalVisivel] = useState(false);
  const listaRef = useRef<FlatList<Movimentacao>>(null);
  useScrollToTop(listaRef);

  const registros = useMemo(() => movimentacoes
    .filter((item) => filtro === 'todos' || item.tipo === filtro)
    .sort((a, b) => b.data.localeCompare(a.data)), [movimentacoes, filtro]);

  async function salvar(dados: Omit<Movimentacao, 'id'>) {
    await adicionar(dados);
    setFiltro('todos');
    setModalVisivel(false);
  }

  return (
    <View style={viewGradient.container}>
      <SafeAreaView style={homeStyles.areaSegura} edges={['top']}>
        <FlatList
          ref={listaRef}
          style={homeStyles.container}
          contentContainerStyle={homeStyles.conteudo}
          data={registros}
          extraData={removendoId}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View>
              <View style={styles.cabecalho}>
                <Text style={styles.titulo} accessibilityRole="header">Movimentações</Text>
                <Text style={styles.subtitulo}>
                  Seu histórico completo, com receitas e despesas de todos os meses.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setModalVisivel(true)}
                  style={({ pressed }) => [homeStyles.botaoAdicionar, pressed && homeStyles.pressionado]}
                >
                  <Text style={homeStyles.textoAdicionar}>+ Adicionar movimentação</Text>
                </Pressable>
                <View style={styles.filtros} accessibilityRole="radiogroup">
                  {filtros.map((opcao) => (
                    <Pressable
                      key={opcao.valor}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: filtro === opcao.valor }}
                      onPress={() => setFiltro(opcao.valor)}
                      style={[styles.filtro, filtro === opcao.valor && styles.filtroSelecionado]}
                    >
                      <Text style={[styles.textoFiltro, filtro === opcao.valor && styles.textoFiltroSelecionado]}>
                        {opcao.titulo}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.contagem}>
                  {carregandoMovimentacoes || erroMovimentacoes
                    ? 'Histórico de movimentações'
                    : `${registros.length} ${registros.length === 1 ? 'movimentação' : 'movimentações'}`}
                </Text>
              </View>
            </View>
          }
          renderItem={({ item, index }) => (
            <TransactionListItem
              movimentacao={item}
              primeira={index === 0}
              ultima={index === registros.length - 1}
              mostrarAno
            />
          )}
          ItemSeparatorComponent={TransactionSeparator}
          ListEmptyComponent={
            <TransactionListEmpty mensagem={filtro === 'todos'
              ? 'Você ainda não tem movimentações.'
              : 'Nenhuma movimentação deste tipo.'}
            />
          }
        />
      </SafeAreaView>
      {modalVisivel && <TransactionModal onFechar={() => setModalVisivel(false)} onSalvar={salvar} />}
    </View>
  );
}