import { StyleSheet } from "react-native";

export const viewContainer = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingTop: 64,
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
  },
});
export const viewGradient = StyleSheet.create({
  container: {
    flex: 1,
    backgroundImage:
      'linear-gradient(180deg, #BBF7D0 0%, #DCFCE7 40%, #F0FDF4 100%)',
  },
});

export const header = StyleSheet.create({
    logo: {
    width: 150,
    height: 150,
  },
    h1: {
    fontSize: 28,
    fontWeight: '700',
    color: '#15803D',
    textAlign: 'center',
    }
});
export const forms = StyleSheet.create({
    container: {
        width: '100%',
        maxWidth: 420,
        marginTop: 40,
    },
    button: {
        width: '100%',
        minHeight: 56,
        backgroundColor: '#15803D',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginTop: 12,
    },
    buttonText: {
        color: '#000000',
        fontSize: 18,
        fontWeight: '700',
    },
    loginLink: {
        marginTop: 20,
        paddingVertical: 12,
        alignItems: 'center',
    },
    loginText: {
        fontSize: 16,
        color: '#000000',
        textAlign: 'center',
    },
    loginHighlight: {
        color: '#15803D',
        fontWeight: '600',
        textDecorationLine: 'underline',
},
})