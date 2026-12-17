import { Alert, Pressable, Text, View } from 'react-native';
import { useMovimentacoes } from '../assets/contexts/transactions-context';
import type { Movimentacao } from '../assets/utils/transaction';
import { formatarData, formatarMoeda } from '../assets/utils/transaction-formatters';
import { homeStyles } from '../styles/home-styles';

type TransactionListItemProps = {
  movimentacao: Movimentacao;
  primeira: boolean;
  ultima: boolean;
  mostrarAno?: boolean;
};

export function TransactionListItem({
  movimentacao,
  primeira,
  ultima,
  mostrarAno = false,
}: TransactionListItemProps) {
  const { remover, removendoId } = useMovimentacoes();

  function confirmarRemocao() {
    if (removendoId !== null) { return; }
    Alert.alert(
      'Remover movimentação?',
      `Deseja remover "${movimentacao.descricao}" de ${formatarMoeda(movimentacao.valor)}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await remover(movimentacao.id);
            } catch {
              Alert.alert('Não foi possível remover', 'Tente novamente.');
            }
          },
        },
      ],
      { cancelable: true },
    );
  }

  return (
    <View style={[
      homeStyles.movimentacao,
      primeira && homeStyles.primeiraMovimentacao,
      ultima && homeStyles.ultimaMovimentacao,
    ]}>
      <View style={homeStyles.detalhesMovimentacao}>
        <Text style={homeStyles.descricao}>{movimentacao.descricao}</Text>
        <Text style={homeStyles.metadados}>
          {movimentacao.tipo === 'receita' ? 'Receita' : 'Despesa'}
          {' • '}{formatarData(movimentacao.data, mostrarAno)}
        </Text>
      </View>
      <View style={homeStyles.acoesMovimentacao}>
        <Text
          style={[
            homeStyles.valorMovimentacao,
            movimentacao.tipo === 'receita' ? homeStyles.valorReceita : homeStyles.valorDespesa,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {movimentacao.tipo === 'receita' ? '+ ' : '− '}
          {formatarMoeda(movimentacao.valor)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remover ${movimentacao.descricao}`}
          disabled={removendoId !== null}
          accessibilityState={{ disabled: removendoId !== null, busy: removendoId === movimentacao.id }}
          onPress={confirmarRemocao}
          style={({ pressed }) => [homeStyles.botaoRemover, pressed && homeStyles.pressionado]}
        >
          <Text style={homeStyles.textoRemover}>
            {removendoId === movimentacao.id ? 'Removendo...' : 'Remover'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export function TransactionSeparator() {
  return (
    <View style={homeStyles.separador}>
      <View style={homeStyles.linhaSeparadora} />
    </View>
  );
}