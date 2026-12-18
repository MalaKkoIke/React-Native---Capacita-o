import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { ForgotPasswordScreen } from '../src/screens/forgot-password-screen';
import { LoginScreen } from '../src/screens/login-screen';
import { InputField } from '../src/components/InputField';
import { recuperarSenha } from '../src/services/auth';

jest.mock('../src/services/auth', () => ({ recuperarSenha: jest.fn(), entrarConta: jest.fn() }));
jest.mock('@react-navigation/elements', () => ({ useHeaderHeight: () => 0 }));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View }));
jest.setTimeout(20000);

let renderer: ReactTestRenderer.ReactTestRenderer;
const navigate = jest.fn();
const mockRecuperar = jest.mocked(recuperarSenha);

function botao(label: string) {
  return renderer.root.findAll(node => node.props.accessibilityLabel === label && typeof node.props.onPress === 'function')[0];
}
function textos() {
  return renderer.root.findAllByType(Text).map(node => node.props.children).flat().join(' ');
}
async function montar(email = 'henrique@example.com') {
  const props = { navigation: { navigate } } as unknown as React.ComponentProps<typeof ForgotPasswordScreen>;
  await act(async () => { renderer = ReactTestRenderer.create(<ForgotPasswordScreen {...props} />); });
  act(() => { renderer.root.findByType(InputField).props.onChangeText(email); });
}
async function enviar() {
  await act(async () => { await botao('Enviar link de recuperação').props.onPress(); });
}
beforeEach(() => { jest.clearAllMocks(); mockRecuperar.mockReset(); });
afterEach(() => { act(() => renderer?.unmount()); });

it.each(['', 'email-sem-formato'])('impede o envio com e-mail inválido: %s', async email => {
  await montar(email);
  await enviar();
  expect(mockRecuperar).not.toHaveBeenCalled();
  expect(renderer.root.findByType(InputField).props.error).not.toBe('');
});

it('aguarda a resposta, evita toque duplo e confirma sem afirmar que a conta existe', async () => {
  let concluir!: () => void;
  mockRecuperar.mockReturnValueOnce(new Promise<void>(resolve => { concluir = resolve; }));
  await montar('  henrique@example.com  ');
  let tentativa!: Promise<void>;
  act(() => {
    const onPress = botao('Enviar link de recuperação').props.onPress;
    tentativa = onPress();
    void onPress();
  });
  expect(mockRecuperar).toHaveBeenCalledTimes(1);
  expect(mockRecuperar).toHaveBeenCalledWith('henrique@example.com');
  expect(botao('Enviar link de recuperação').props.accessibilityState.busy).toBe(true);
  expect(renderer.root.findByType(InputField).props.editable).toBe(false);
  expect(textos()).not.toContain('Confira seu e-mail');
  await act(async () => { concluir(); await tentativa; });
  expect(textos()).toContain('Se houver uma conta com esse e-mail');
  expect(botao('Enviar link de recuperação')).toBeUndefined();
});

it('apresenta a mesma confirmação se o Firebase informar usuário inexistente', async () => {
  mockRecuperar.mockRejectedValueOnce({ code: 'auth/user-not-found' });
  await montar();
  await enviar();
  expect(textos()).toContain('Se houver uma conta com esse e-mail');
  expect(textos()).not.toContain('usuário inexistente');
});

it.each([
  ['auth/network-request-failed', 'Verifique sua conexão'],
  ['auth/too-many-requests', 'Muitas tentativas'],
  ['auth/internal-error', 'Não foi possível solicitar o link'],
])('trata %s, preserva o e-mail e permite tentar novamente', async (code, mensagem) => {
  mockRecuperar.mockRejectedValueOnce({ code }).mockResolvedValueOnce(undefined);
  await montar();
  await enviar();
  expect(textos()).toContain(mensagem);
  expect(renderer.root.findByType(InputField).props.value).toBe('henrique@example.com');
  expect(botao('Enviar link de recuperação').props.disabled).toBe(false);
  await enviar();
  expect(mockRecuperar).toHaveBeenCalledTimes(2);
  expect(textos()).toContain('Confira seu e-mail');
});

it('permite voltar ao Login e abrir a recuperação pelo link do Login', async () => {
  await montar();
  act(() => { botao('Voltar para o login').props.onPress(); });
  expect(navigate).toHaveBeenCalledWith('Login');
  act(() => { renderer.unmount(); });
  const props = { navigation: { navigate } } as unknown as React.ComponentProps<typeof LoginScreen>;
  await act(async () => { renderer = ReactTestRenderer.create(<LoginScreen {...props} />); });
  act(() => { botao('Esqueci minha senha').props.onPress(); });
  expect(navigate).toHaveBeenCalledWith('ForgotPassword');
});
