import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useMovimentacoes } from '../assets/contexts/transactions-context';
import { homeStyles } from '../styles/home-styles';

type TransactionListEmptyProps = {
  mensagem: string;
};

export function TransactionListEmpty({ mensagem }: TransactionListEmptyProps) {
  const { carregandoMovimentacoes, erroMovimentacoes, tentarNovamente } = useMovimentacoes();
  return (
    <View style={homeStyles.listaVazia}>
      {carregandoMovimentacoes && <ActivityIndicator size="small" color="#15803D" />}
      <Text style={homeStyles.textoVazio} accessibilityLiveRegion="polite">
        {carregandoMovimentacoes ? 'Carregando movimentações...' : erroMovimentacoes || mensagem}
      </Text>
      {!!erroMovimentacoes && (
        <Pressable
          accessibilityRole="button"
          onPress={tentarNovamente}
          style={homeStyles.botaoTentarNovamente}
        >
          <Text style={homeStyles.textoTentarNovamente}>Tentar novamente</Text>
        </Pressable>
      )}
    </View>
  );
}