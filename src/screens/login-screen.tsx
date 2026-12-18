import { ActivityIndicator, View, Image, Text, ScrollView, Pressable, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { InputField } from '../components/InputField';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../routes/authroutes';
import { useRef, useState } from 'react';
import { validarPreenchimento } from '../assets/utils/validations';
import { entrarConta } from '../services/auth';
import { viewGradient } from '../styles/main-styles';
import { authStyles } from '../styles/auth-styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';


type LoginScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Login'
>;

export function LoginScreen(props: LoginScreenProps) {
    const headerHeight = useHeaderHeight();

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erroEmail, setErroEmail] = useState('');
    const [erroSenha, setErroSenha] = useState('');

    const [entrando, setEntrando] = useState(false);
    const enviando = useRef(false);

    async function handleLogin() {
        if (enviando.current) {
            return;
        }
        const mensagemErroEmail = validarPreenchimento(email.trim());
        setErroEmail(mensagemErroEmail);

        const mensagemErroSenha = validarPreenchimento(senha);
        setErroSenha(mensagemErroSenha);
        if (mensagemErroEmail !== '' || mensagemErroSenha !== '') {
            return;
        }
        enviando.current = true;
        setEntrando(true);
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
        } finally {
            enviando.current = false;
            setEntrando(false);
        }
    }
    
    return (
        <View style={viewGradient.container}>
            <SafeAreaView style={authStyles.container} edges={['top', 'bottom']}>
                <KeyboardAvoidingView
                    style={authStyles.container}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={headerHeight}
                >
                    <ScrollView
                        style={authStyles.container}
                        contentContainerStyle={authStyles.conteudoLogin}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={authStyles.marcaLogin}>
                            <View style={authStyles.fundoLogo}>
                                <Image
                                    source={require('../assets/images/h-financas-mark.png')}
                                    style={authStyles.logo}
                                    resizeMode="contain"
                                    accessible={false}
                                />
                            </View>
                            <Text style={authStyles.nomeMarca}>H Finanças</Text>
                            <Text style={authStyles.fraseMarca}>
                                Seu dinheiro, com mais clareza.
                            </Text>
                        </View>

                        <View style={authStyles.cartao}>
                            <Text style={authStyles.titulo}>Bom te ver de novo</Text>
                            <Text style={authStyles.subtitulo}>
                                Entre para acompanhar suas finanças.
                            </Text>
                            <InputField
                                label="E-mail"
                                placeholder="seuemail@exemplo.com"
                                keyboardType="email-address"
                                value={email}
                                onChangeText={setEmail}
                                error={erroEmail}
                                editable={!entrando}
                            />
                            <InputField
                                label="Senha"
                                placeholder="Digite sua senha"
                                keyboardType="default"
                                secureTextEntry={true}
                                value={senha}
                                onChangeText={setSenha}
                                error={erroSenha}
                                editable={!entrando}
                            />
                            <Pressable
                                accessibilityRole="link"
                                accessibilityLabel="Esqueci minha senha"
                                accessibilityState={{ disabled: entrando }}
                                disabled={entrando}
                                style={authStyles.linkRecuperacao}
                                onPress={() => props.navigation.navigate('ForgotPassword')}
                            >
                                <Text style={authStyles.destaqueLink}>Esqueci minha senha</Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Entrar"
                                accessibilityState={{ disabled: entrando, busy: entrando }}
                                disabled={entrando}
                                style={({ pressed }) => [
                                    authStyles.botao,
                                    entrando && authStyles.pressionado,
                                    pressed && authStyles.pressionado,
                                ]}
                                onPress={handleLogin}
                            >
                                {entrando && <ActivityIndicator color="#FFFFFF" accessible={false} />}
                                <Text style={authStyles.textoBotao} accessibilityLiveRegion="polite">
                                    {entrando ? 'Entrando...' : 'Entrar'}
                                </Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="link"
                                accessibilityState={{ disabled: entrando }}
                                disabled={entrando}
                                style={authStyles.link}
                                onPress={() => props.navigation.navigate('Register')}
                            >
                                <Text style={authStyles.textoLink}>
                                    Ainda não tem conta?{' '}
                                    <Text style={authStyles.destaqueLink}>Cadastre-se</Text>
                                </Text>
                            </Pressable>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}