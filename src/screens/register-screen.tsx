import { View, Image, StyleSheet, Text, ScrollView, Pressable,  Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { InputField } from '../components/InputField';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../routes/authroutes';
import { useState } from 'react';
import { validarNome, validarEmail, validarSenha, validarConfirmacaoSenha } from '../assets/utils/validations';
import { useHeaderHeight } from '@react-navigation/elements';
import { criarConta } from '../services/auth';

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

export function RegisterScreen (props: RegisterScreenProps){

    const headerHeight = useHeaderHeight();

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarsenha, setConfirmarsenha] = useState('');

    const [erroNome, setErroNome] = useState('');
    const [erroEmail, setErroEmail] = useState('');
    const [erroSenha, setErroSenha] = useState('');
    const [erroConfirmarSenha, setErroConfirmarSenha] = useState('');

    async function handleCadastrar() {
        const mensagemErro = validarNome(nome);
        setErroNome(mensagemErro);
        const mensagemErroEmail = validarEmail(email);
        setErroEmail(mensagemErroEmail);
        const mensagemErroSenha = validarSenha(senha);
        setErroSenha(mensagemErroSenha);
        const mensagemErroConfirmarSenha = validarConfirmacaoSenha(senha, confirmarsenha);
        setErroConfirmarSenha(mensagemErroConfirmarSenha);

        if (
            mensagemErro !== '' ||
            mensagemErroEmail !== '' ||
            mensagemErroSenha !== '' ||
            mensagemErroConfirmarSenha !== ''
        ) {
        return;
        }
        try {
        await criarConta(email.trim(), senha);

        Alert.alert('Cadastro', 'Conta criada com sucesso.');
        } catch {
        Alert.alert(
        'Cadastro',
        'Não foi possível criar sua conta. Tente novamente.'
  );
}
    }

    return (
        <View style={viewGradient.container}>
        <KeyboardAvoidingView 
        style={viewContainer.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={headerHeight}>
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
                    value={nome}
                    onChangeText={setNome}
                    error={erroNome}
                />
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
                <InputField
                    label="Confirmar Senha"
                    placeholder="Digite novamente sua senha..."
                    keyboardType="default"
                    secureTextEntry={true}
                    value={confirmarsenha}
                    onChangeText={setConfirmarsenha}
                    error={erroConfirmarSenha}
                />
                <Pressable 
                    style={forms.button}
                    onPress={handleCadastrar}
                    >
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
        </KeyboardAvoidingView>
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