import { View, Image, StyleSheet, Text, ScrollView, Pressable} from 'react-native';
import { InputField } from '../components/InputField';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../routes/authroutes';

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

export function RegisterScreen (props: RegisterScreenProps){

    return (
        <View style={viewGradient.container}>
        <ScrollView style={viewContainer.container}
        contentContainerStyle={viewContainer.content}
        keyboardShouldPersistTaps="handled">
            <View>
                <Image source={require('../assets/images/money-bag-svgrepo-com.png')}
                style={header.logo}
                resizeMode="contain"
                />
            <Text style={header.h1}>H Finanças</Text>
            </View>
            <View style={forms.container}>
                <InputField
                    label="Nome"
                    placeholder="Digite seu nome aqui..."
                    keyboardType="default"
                />
                <InputField
                    label="E-mail"
                    placeholder="Cadastre seu e-mail aqui..."
                    keyboardType="email-address"
                />
                <InputField
                    label="Senha"
                    placeholder="Cadastre sua senha aqui..."
                    keyboardType="default"
                    secureTextEntry={true}
                />
                <InputField
                    label="Confirmar Senha"
                    placeholder="Digite novamente sua senha..."
                    keyboardType="default"
                    secureTextEntry={true}
                />
                <Pressable style={forms.button}>
                    <Text style={forms.buttonText}>Cadastrar</Text>
                </Pressable>
                    <Pressable
                        style={forms.loginLink}
                        onPress={() => props.navigation.navigate('Login')}
                     >
                    <Text style={forms.loginText}>
                        Ja tem conta?{' '}
                    <Text style={forms.loginHighlight}>Voltar ao login</Text>
                    </Text>
                </Pressable>
            </View>
        </ScrollView>
        </View>
    )
}

const viewContainer = StyleSheet.create({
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
const viewGradient = StyleSheet.create({
  container: {
    flex: 1,
    backgroundImage:
      'linear-gradient(180deg, #BBF7D0 0%, #DCFCE7 40%, #F0FDF4 100%)',
  },
});

const header = StyleSheet.create({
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
const forms = StyleSheet.create({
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