import { StyleSheet } from 'react-native';

export const navigationStyles = StyleSheet.create({
  barra: {
    backgroundColor: '#FFFFFF',
    borderTopColor: '#DCE9DF',
    borderTopWidth: 1,
    paddingTop: 7,
    elevation: 0,
  },
  rotulo: {
    fontSize: 12,
    fontWeight: '600',
  },
  icone: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  telhado: {
    width: 12,
    height: 12,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    top: 2,
  },
  casa: {
    width: 15,
    height: 13,
    borderWidth: 2,
    borderTopWidth: 0,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    marginTop: 7,
  },
  linhaLista: {
    width: 18,
    height: 2,
    borderRadius: 1,
    marginVertical: 2,
  },
});