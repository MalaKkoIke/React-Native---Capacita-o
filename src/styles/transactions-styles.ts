import { StyleSheet } from 'react-native';

export const transactionsStyles = StyleSheet.create({
  cabecalho: {
    marginBottom: 20,
  },
  titulo: {
    color: '#052E16',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginTop: 8,
  },
  subtitulo: {
    color: '#466253',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 22,
  },
  filtros: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  filtro: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CFE3D5',
    backgroundColor: '#FFFFFF',
  },
  filtroSelecionado: {
    backgroundColor: '#087A35',
    borderColor: '#087A35',
  },
  textoFiltro: {
    fontSize: 13,
    fontWeight: '600',
    color: '#466253',
  },
  textoFiltroSelecionado: {
    color: '#FFFFFF',
  },
  contagem: {
    color: '#466253',
    fontSize: 13,
  },
});