import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Alert, TextInput } from 'react-native';
import { LoginScreen } from '../src/screens/login-screen';
import { RegisterScreen } from '../src/screens/register-screen';
import { InputField } from '../src/components/InputField';
import { AuthContext } from '../src/assets/contexts/auth-context';
import { criarConta, entrarConta } from '../src/services/auth';

jest.mock('../src/services/auth', () => ({ criarConta: jest.fn(), entrarConta: jest.fn() }));
jest.mock('@react-native-firebase/auth', () => ({ getAuth: () => ({ currentUser: null }) }));
jest.mock('@react-navigation/elements', () => ({ useHeaderHeight: () => 0 }));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View }));
jest.setTimeout(20000);

let renderer: ReactTestRenderer.ReactTestRenderer;
const atualizarUsuario = jest.fn();
const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

function botao(label: string) {
  return renderer.root.findAll(node => node.props.accessibilityLabel === label && typeof node.props.onPress === 'function')[0];
}

async function montar(cadastro: boolean) {
  const navigation = { navigate: jest.fn() };
  await act(async () => {
    renderer = ReactTestRenderer.create(
      <AuthContext.Provider value={{ usuario: null, inicializando: false, atualizarUsuario }}>
        {cadastro
          ? <RegisterScreen {...({ navigation } as unknown as React.ComponentProps<typeof RegisterScreen>)} />
          : <LoginScreen {...({ navigation } as unknown as React.ComponentProps<typeof LoginScreen>)} />}
      </AuthContext.Provider>,
    );
  });
  act(() => {
    for (const campo of renderer.root.findAllByType(InputField)) {
      const valores: Record<string, string> = {
        Nome: 'Henrique', 'E-mail': 'henrique@example.com', Senha: 'Senha123!', 'Confirmar senha': 'Senha123!',
      };
      campo.props.onChangeText(valores[campo.props.label]);
    }
  });
}

beforeEach(() => { jest.clearAllMocks(); });
afterEach(() => { act(() => renderer?.unmount()); });

describe.each([
  ['Login', false, 'Entrar', entrarConta],
  ['Cadastro', true, 'Criar conta', criarConta],
] as const)('%s: espera pela autenticação', (_nome, cadastro, label, servico) => {
  it('bloqueia dois toques no mesmo instante e libera depois da resposta', async () => {
    let concluir!: () => void;
    const resposta = new Promise<void>(resolve => { concluir = resolve; });
    jest.mocked(servico).mockReturnValueOnce(resposta as unknown as ReturnType<typeof servico>);
    await montar(cadastro);
    let tentativa!: Promise<void>;
    act(() => {
      const enviar = botao(label).props.onPress;
      tentativa = enviar();
      void enviar();
    });
    expect(servico).toHaveBeenCalledTimes(1);
    expect(botao(label).props.disabled).toBe(true);
    expect(botao(label).props.accessibilityState.busy).toBe(true);
    expect(renderer.root.findAllByType(TextInput).every(campo => campo.props.editable === false)).toBe(true);
    expect(alert).not.toHaveBeenCalled();
    await act(async () => { concluir(); await tentativa; });
    expect(botao(label).props.disabled).toBe(false);
    expect(alert).toHaveBeenCalledTimes(1);
    if (cadastro) { expect(atualizarUsuario).toHaveBeenCalledTimes(1); }
  });

  it('preserva os dados após falha e permite uma nova tentativa', async () => {
    jest.mocked(servico).mockRejectedValueOnce({ code: 'auth/network-request-failed' });
    await montar(cadastro);
    await act(async () => { await botao(label).props.onPress(); });
    expect(botao(label).props.disabled).toBe(false);
    expect(renderer.root.findAllByType(InputField).find(campo => campo.props.label === 'E-mail')?.props.value).toBe('henrique@example.com');
    expect(alert).toHaveBeenCalledTimes(1);
    jest.mocked(servico).mockResolvedValueOnce(undefined as unknown as Awaited<ReturnType<typeof servico>>);
    await act(async () => { await botao(label).props.onPress(); });
    expect(servico).toHaveBeenCalledTimes(2);
  });
});
