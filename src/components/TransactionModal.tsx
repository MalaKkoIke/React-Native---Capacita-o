import { useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Movimentacao } from '../assets/utils/transaction';
import {
  validarDadosMovimentacao,
  type ErrosMovimentacao,
} from '../assets/utils/transaction-validation';
import { transactionModalStyles as styles } from '../styles/transaction-modal-styles';
import { InputField } from './InputField';

type TransactionModalProps = {
  onFechar: () => void;
  onSalvar: (movimentacao: Omit<Movimentacao, 'id'>) => Promise<void>;
};

function obterDataDeHoje(): string {
  const hoje = new Date();
  return [
    String(hoje.getDate()).padStart(2, '0'),
    String(hoje.getMonth() + 1).padStart(2, '0'),
    String(hoje.getFullYear()).padStart(4, '0'),
  ].join('/');
}

function formatarDataDigitada(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4, 8)]
    .filter(Boolean)
    .join('/');
}

export function TransactionModal({ onFechar, onSalvar }: TransactionModalProps) {
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState<Movimentacao['tipo']>('despesa');
  const [data, setData] = useState(obterDataDeHoje);
  const [erros, setErros] = useState<ErrosMovimentacao>({});
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState('');
  const salvamentoEmAndamento = useRef(false);

  function fechar() {
    if (salvamentoEmAndamento.current) {
      return;
    }

    Keyboard.dismiss();
    onFechar();
  }

  async function salvar() {
    if (salvamentoEmAndamento.current) {
      return;
    }

    const resultado = validarDadosMovimentacao({ descricao, valor, tipo, data });
    setErros(resultado.erros);
    setErroSalvar('');

    if (resultado.movimentacao === null) {
      return;
    }

    salvamentoEmAndamento.current = true;
    setSalvando(true);
    Keyboard.dismiss();

    try {
      await onSalvar(resultado.movimentacao);
    } catch {
      setErroSalvar('Não foi possível salvar. Tente novamente.');
    } finally {
      salvamentoEmAndamento.current = false;
      setSalvando(false);
    }
  }

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={fechar}
    >
      <View style={styles.fundo}>
        <Pressable
          style={styles.fundoClicavel}
          onPress={fechar}
          accessibilityRole="button"
          accessibilityLabel="Fechar nova movimentação"
        />
        <KeyboardAvoidingView
          style={styles.areaTeclado}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          pointerEvents="box-none"
        >
          <SafeAreaView
            style={styles.areaSegura}
            edges={['top', 'bottom']}
            pointerEvents="box-none"
          >
            <View style={styles.cartao} accessibilityViewIsModal>
              <View style={styles.cabecalho}>
                <View style={styles.textosCabecalho}>
                  <Text style={styles.titulo} accessibilityRole="header">
                    Nova movimentação
                  </Text>
                  <Text style={styles.subtitulo}>Registre uma receita ou despesa.</Text>
                </View>
                <Pressable
                  style={styles.botaoFechar}
                  onPress={fechar}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar formulário"
                >
                  <Text style={styles.iconeFechar}>×</Text>
                </Pressable>
              </View>

              <ScrollView
                contentContainerStyle={styles.formulario}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.label}>Tipo de movimentação</Text>
                <View style={styles.tipos} accessibilityRole="radiogroup">
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: tipo === 'receita' }}
                    onPress={() => setTipo('receita')}
                    style={[
                      styles.opcaoTipo,
                      tipo === 'receita' && styles.receitaSelecionada,
                    ]}
                  >
                    <Text style={[styles.textoTipo, tipo === 'receita' && styles.textoReceita]}>
                      ↑ Receita
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: tipo === 'despesa' }}
                    onPress={() => setTipo('despesa')}
                    style={[
                      styles.opcaoTipo,
                      tipo === 'despesa' && styles.despesaSelecionada,
                    ]}
                  >
                    <Text style={[styles.textoTipo, tipo === 'despesa' && styles.textoDespesa]}>
                      ↓ Despesa
                    </Text>
                  </Pressable>
                </View>
                {erros.tipo ? <Text style={styles.erro}>{erros.tipo}</Text> : null}

                <InputField
                  label="Valor (R$)"
                  placeholder="0,00"
                  keyboardType="decimal-pad"
                  value={valor}
                  onChangeText={setValor}
                  error={erros.valor}
                  maxLength={24}
                />
                <InputField
                  label="Descrição"
                  placeholder="Ex.: supermercado ou salário"
                  value={descricao}
                  onChangeText={setDescricao}
                  error={erros.descricao}
                  maxLength={120}
                />
                <InputField
                  label="Data"
                  placeholder="DD/MM/AAAA"
                  keyboardType="number-pad"
                  value={data}
                  onChangeText={(texto) => setData(formatarDataDigitada(texto))}
                  error={erros.data}
                  maxLength={10}
                />
                <Text style={styles.observacao}>
                  O dashboard exibe as movimentações do mês atual.
                </Text>

                {erroSalvar ? (
                  <Text style={styles.erro} accessibilityLiveRegion="polite">
                    {erroSalvar}
                  </Text>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Salvar movimentação"
                  accessibilityState={{ disabled: salvando, busy: salvando }}
                  disabled={salvando}
                  onPress={salvar}
                  style={({ pressed }) => [
                    styles.botaoSalvar,
                    (pressed || salvando) && styles.pressionado,
                  ]}
                >
                  <Text style={styles.textoSalvar}>
                    {salvando ? 'Salvando...' : 'Salvar movimentação'}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={fechar}
                  style={({ pressed }) => [styles.botaoCancelar, pressed && styles.pressionado]}
                >
                  <Text style={styles.textoCancelar}>Cancelar</Text>
                </Pressable>
              </ScrollView>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}