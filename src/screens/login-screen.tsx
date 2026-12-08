import { View, Image, StyleSheet, Text, ScrollView, Pressable, Alert} from 'react-native';
import { InputField } from '../components/InputField';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../routes/authroutes';
import { useState } from 'react';
import { validarPreenchimento } from '../assets/utils/validations';
import { entrarConta } from '../services/auth';


type LoginScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Login'
>;

export function LoginScreen(props: LoginScreenProps) {

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erroEmail, setErroEmail] = useState('');
    const [erroSenha, setErroSenha] = useState('');

    async function handleLogin() {
        const mensagemErroEmail = validarPreenchimento(email.trim());
        setErroEmail(mensagemErroEmail);

        const mensagemErroSenha = validarPreenchimento(senha);
        setErroSenha(mensagemErroSenha);
        if (mensagemErroEmail !== '' || mensagemErroSenha !== '') {
            return;
        }
        try {
            await entrarConta(email.trim(), senha);

            Alert.alert('Sucesso', 'Login realizado com sucesso!');
        } catch (erro) {
            const codigo =
            typeof erro === 'object' && erro !== null && 'code' in erro
            ? erro.code
            : '';
        if (
            codigo === 'auth/invalid-credential' ||
            codigo === 'auth/wrong-password' ||
            codigo === 'auth/user-not-found' ||
            codigo === 'auth/invalid-email'
        ) {
            Alert.alert('Não foi possível entrar', 'E-mail ou senha inválidos.');
        } else if (codigo === 'auth/network-request-failed') {
            Alert.alert('Falha de conexão', 'Verifique sua conexão e tente novamente.');
        } else if (codigo === 'auth/too-many-requests') {
            Alert.alert('Aguarde', 'Muitas tentativas. Tente novamente mais tarde.');
        } else {
            Alert.alert('Erro', 'Não foi possível entrar. Tente novamente.');
        }
        }
    }
    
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
                    label="E-mail"
                    placeholder="Cadastre seu e-mail aqui..."
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                    error={erroEmail}
                />
                <InputField
                    label="Senha"
                    placeholder="Cadastre sua senha aqui..."
                    keyboardType="default"
                    secureTextEntry={true}
                    value={senha}
                    onChangeText={setSenha}
                    error={erroSenha}
                />
                <Pressable 
                    style={forms.button}
                    onPress={handleLogin}
                    >
                    <Text style={forms.buttonText}>Login</Text>
                </Pressable>
                    <Pressable
                        style={forms.loginLink}
                        onPress={() => props.navigation.navigate('Register')}
                    >
                    <Text style={forms.loginText}>
                        Não tem uma conta?{' '}
                    <Text style={forms.loginHighlight}>Cadastre-se</Text>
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