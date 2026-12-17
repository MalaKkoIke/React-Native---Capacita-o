import { StyleSheet } from 'react-native';

export const inputFieldStyles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#244332',
    marginBottom: 8,
  },
  input: {
    width: '100%',
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D8E5DC',
    backgroundColor: '#F6FAF7',
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 16,
    color: '#142E1E',
  },
  inputFocused: {
    borderColor: '#15803D',
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: '#DC2626',
    backgroundColor: '#FFF9F8',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
});