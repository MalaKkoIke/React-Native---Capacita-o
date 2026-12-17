import { StyleSheet } from 'react-native';

export const transactionModalStyles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(5, 30, 15, 0.48)',
  },
  fundoClicavel: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  areaTeclado: {
    flex: 1,
  },
  areaSegura: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  cartao: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '94%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    overflow: 'hidden',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 22,
    paddingHorizontal: 22,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E5EBE7',
    gap: 8,
  },
  textosCabecalho: {
    flex: 1,
  },
  titulo: {
    color: '#10291A',
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitulo: {
    color: '#637268',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
  },
  botaoFechar: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#F2F7F3',
  },
  iconeFechar: {
    fontSize: 28,
    lineHeight: 32,
    color: '#466253',
  },
  formulario: {
    padding: 22,
    paddingBottom: 12,
  },
  label: {
    color: '#244332',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  tipos: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  opcaoTipo: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#D8E5DC',
    borderRadius: 14,
    backgroundColor: '#F6FAF7',
  },
  receitaSelecionada: {
    borderColor: '#15803D',
    backgroundColor: '#ECFDF3',
  },
  despesaSelecionada: {
    borderColor: '#DC2626',
    backgroundColor: '#FFF1F0',
  },
  textoTipo: {
    color: '#637268',
    fontSize: 16,
    fontWeight: '600',
  },
  textoReceita: {
    color: '#15803D',
  },
  textoDespesa: {
    color: '#B91C1C',
  },
  erro: {
    color: '#DC2626',
    fontSize: 12,
    marginBottom: 14,
  },
  observacao: {
    color: '#637268',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 18,
  },
  botaoSalvar: {
    minHeight: 54,
    backgroundColor: '#087A35',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
  },
  textoSalvar: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  botaoCancelar: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    padding: 12,
  },
  textoCancelar: {
    color: '#466253',
    fontSize: 15,
    fontWeight: '600',
  },
  pressionado: {
    opacity: 0.75,
  },
});