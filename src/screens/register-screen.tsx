import { ActivityIndicator, View, Image, Text, ScrollView, Pressable,  Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { InputField } from '../components/InputField';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../routes/authroutes';
import { useRef, useState, useContext } from 'react';
import { validarNome, validarEmail, validarSenha, validarConfirmacaoSenha } from '../assets/utils/validations';
import { useHeaderHeight } from '@react-navigation/elements';
import { criarConta } from '../services/auth';
import { viewGradient } from '../styles/main-styles';
import { authStyles } from '../styles/auth-styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../assets/contexts/auth-context';
import { getAuth } from '@react-native-firebase/auth';

type RegisterScreenProps = NativeStackScreenProps<
  AuthStackParamList,
  'Register'
>;

export function RegisterScreen (props: RegisterScreenProps){

    const contexto = useContext(AuthContext);

    if (contexto === undefined) {
        throw new Error('RegisterScreen precisa estar dentro do AuthProvider.');
    }

    const { atualizarUsuario } = contexto;

    const headerHeight = useHeaderHeight();

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarsenha, setConfirmarsenha] = useState('');

    const [erroNome, setErroNome] = useState('');
    const [erroEmail, setErroEmail] = useState('');
    const [erroSenha, setErroSenha] = useState('');
    const [erroConfirmarSenha, setErroConfirmarSenha] = useState('');

    const [cadastrando, setCadastrando] = useState(false);
    const enviando = useRef(false);

    async function handleCadastrar() {
        if (enviando.current) {
            return;
        }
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
        enviando.current = true;
        setCadastrando(true);
        try {
        await criarConta(email.trim(), senha, nome);
        atualizarUsuario(getAuth().currentUser);
        Alert.alert('Cadastro', 'Conta criada com sucesso.');
        } catch {
        Alert.alert(
        'Cadastro',
        'Não foi possível criar sua conta. Tente novamente.'
  );
} finally {
            enviando.current = false;
            setCadastrando(false);
        }
    }

    return (
        <View style={viewGradient.container}>
            <SafeAreaView style={authStyles.container} edges={['bottom']}>
                <KeyboardAvoidingView
                    style={authStyles.container}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={headerHeight}
                >
                    <ScrollView
                        style={authStyles.container}
                        contentContainerStyle={authStyles.conteudoCadastro}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={authStyles.marcaCadastro}>
                            <View style={authStyles.fundoLogoCompacto}>
                                <Image
                                    source={require('../assets/images/h-financas-mark.png')}
                                    style={authStyles.logoCompacto}
                                    resizeMode="contain"
                                    accessible={false}
                                />
                            </View>
                            <View style={authStyles.textoMarca}>
                                <Text style={authStyles.nomeMarcaCompacto}>H Finanças</Text>
                                <Text style={authStyles.fraseMarcaCompacta}>
                                    Mais controle para o seu dia a dia.
                                </Text>
                            </View>
                        </View>

                        <View style={authStyles.cartao}>
                            <Text style={authStyles.titulo}>Crie sua conta</Text>
                            <Text style={authStyles.subtitulo}>
                                Comece a organizar suas finanças por aqui.
                            </Text>
                            <InputField
                                label="Nome"
                                placeholder="Como podemos te chamar?"
                                keyboardType="default"
                                value={nome}
                                onChangeText={setNome}
                                error={erroNome}
                                editable={!cadastrando}
                            />
                            <InputField
                                label="E-mail"
                                placeholder="seuemail@exemplo.com"
                                keyboardType="email-address"
                                value={email}
                                onChangeText={setEmail}
                                error={erroEmail}
                                editable={!cadastrando}
                            />
                            <InputField
                                label="Senha"
                                placeholder="Crie uma senha"
                                keyboardType="default"
                                secureTextEntry={true}
                                value={senha}
                                onChangeText={setSenha}
                                error={erroSenha}
                                editable={!cadastrando}
                            />
                            <Text style={authStyles.dicaSenha}>
                                Use pelo menos 8 caracteres, um número e um símbolo.
                            </Text>
                            <InputField
                                label="Confirmar senha"
                                placeholder="Repita sua senha"
                                keyboardType="default"
                                secureTextEntry={true}
                                value={confirmarsenha}
                                onChangeText={setConfirmarsenha}
                                error={erroConfirmarSenha}
                                editable={!cadastrando}
                            />
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Criar conta"
                                accessibilityState={{ disabled: cadastrando, busy: cadastrando }}
                                disabled={cadastrando}
                                style={({ pressed }) => [
                                    authStyles.botao,
                                    cadastrando && authStyles.pressionado,
                                    pressed && authStyles.pressionado,
                                ]}
                                onPress={handleCadastrar}
                            >
                                {cadastrando && <ActivityIndicator color="#FFFFFF" accessible={false} />}
                                <Text style={authStyles.textoBotao} accessibilityLiveRegion="polite">
                                    {cadastrando ? 'Criando conta...' : 'Criar conta'}
                                </Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="link"
                                accessibilityState={{ disabled: cadastrando }}
                                disabled={cadastrando}
                                style={authStyles.link}
                                onPress={() => props.navigation.navigate('Login')}
                            >
                                <Text style={authStyles.textoLink}>
                                    Já tem uma conta?{' '}
                                    <Text style={authStyles.destaqueLink}>Entre aqui</Text>
                                </Text>
                            </Pressable>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}