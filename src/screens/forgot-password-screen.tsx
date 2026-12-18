import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useHeaderHeight } from '@react-navigation/elements';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AuthStackParamList } from '../routes/authroutes';
import { InputField } from '../components/InputField';
import { validarEmail } from '../assets/utils/validations';
import { recuperarSenha } from '../services/auth';
import { authStyles as styles } from '../styles/auth-styles';
import { viewGradient } from '../styles/main-styles';

type ForgotPasswordScreenProps = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: ForgotPasswordScreenProps) {
  const headerHeight = useHeaderHeight();
  const [email, setEmail] = useState('');
  const [erroEmail, setErroEmail] = useState('');
  const [erroEnvio, setErroEnvio] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [solicitado, setSolicitado] = useState(false);
  const envioEmAndamento = useRef(false);

  async function enviarLink() {
    if (envioEmAndamento.current || solicitado) {
      return;
    }
    const mensagem = validarEmail(email);
    setErroEmail(mensagem);
    setErroEnvio('');
    if (mensagem !== '') {
      return;
    }

    envioEmAndamento.current = true;
    setEnviando(true);
    Keyboard.dismiss();
    try {
      await recuperarSenha(email.trim());
      setSolicitado(true);
    } catch (erro) {
      const codigo = typeof erro === 'object' && erro !== null && 'code' in erro
        ? erro.code : '';
      if (codigo === 'auth/user-not-found') {
        // Mantém a mesma confirmação quando o provedor revela uma conta ausente.
        setSolicitado(true);
      } else if (codigo === 'auth/network-request-failed') {
        setErroEnvio('Verifique sua conexão e tente novamente.');
      } else if (codigo === 'auth/too-many-requests') {
        setErroEnvio('Muitas tentativas. Aguarde um pouco antes de tentar novamente.');
      } else {
        setErroEnvio('Não foi possível solicitar o link. Tente novamente.');
      }
    } finally {
      envioEmAndamento.current = false;
      setEnviando(false);
    }
  }

  return (
    <View style={viewGradient.container}>
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={headerHeight}
        >
          <ScrollView
            contentContainerStyle={styles.conteudoRecuperacao}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.marcaCadastro}>
              <View style={styles.fundoLogoCompacto}>
                <Image
                  source={require('../assets/images/h-financas-mark.png')}
                  style={styles.logoCompacto}
                  resizeMode="contain"
                  accessible={false}
                />
              </View>
              <View style={styles.textoMarca}>
                <Text style={styles.nomeMarcaCompacto}>H Finanças</Text>
                <Text style={styles.fraseMarcaCompacta}>Vamos recuperar seu acesso.</Text>
              </View>
            </View>

            <View style={styles.cartao}>
              <Text style={styles.titulo} accessibilityRole="header">
                {solicitado ? 'Confira seu e-mail' : 'Esqueceu a senha?'}
              </Text>
              {solicitado ? (
                <View style={styles.confirmacaoRecuperacao} accessibilityLiveRegion="polite">
                  <Text style={styles.textoConfirmacao}>
                    Se houver uma conta com esse e-mail, você receberá um link para redefinir sua senha.
                  </Text>
                  <Text style={styles.dicaRecuperacao}>
                    Confira também a pasta de spam. Abra o link, crie uma nova senha e volte para entrar no aplicativo.
                  </Text>
                </View>
              ) : (
                <>
                  <Text style={styles.subtitulo}>
                    Informe o e-mail da sua conta para solicitar um link de recuperação.
                  </Text>
                  <InputField
                    label="E-mail"
                    placeholder="seuemail@exemplo.com"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={texto => { setEmail(texto); setErroEmail(''); setErroEnvio(''); }}
                    editable={!enviando}
                    error={erroEmail}
                  />
                  {erroEnvio !== '' && (
                    <Text style={styles.erroRecuperacao} accessibilityRole="alert" accessibilityLiveRegion="polite">
                      {erroEnvio}
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Enviar link de recuperação"
                    accessibilityState={{ disabled: enviando, busy: enviando }}
                    disabled={enviando}
                    onPress={enviarLink}
                    style={({ pressed }) => [styles.botao, (pressed || enviando) && styles.pressionado]}
                  >
                    {enviando && <ActivityIndicator color="#FFFFFF" accessible={false} />}
                    <Text style={styles.textoBotao} accessibilityLiveRegion="polite">
                      {enviando ? 'Enviando...' : 'Enviar link'}
                    </Text>
                  </Pressable>
                </>
              )}
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Voltar para o login"
                accessibilityState={{ disabled: enviando }}
                disabled={enviando}
                onPress={() => navigation.navigate('Login')}
                style={styles.link}
              >
                <Text style={styles.destaqueLink}>Voltar para o login</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
