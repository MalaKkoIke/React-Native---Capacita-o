import { getAuth, sendPasswordResetEmail, setLanguageCode } from '@react-native-firebase/auth';
import { recuperarSenha } from '../src/services/auth';

jest.mock('@react-native-firebase/auth', () => ({
  getAuth: jest.fn(() => ({ name: 'auth-teste' })),
  setLanguageCode: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
}));

beforeEach(() => { jest.clearAllMocks(); });

it('solicita o link em português para o endereço sem espaços externos', async () => {
  jest.mocked(setLanguageCode).mockResolvedValueOnce(undefined);
  jest.mocked(sendPasswordResetEmail).mockResolvedValueOnce(undefined);
  await recuperarSenha('  henrique@example.com  ');
  const auth = jest.mocked(getAuth).mock.results[0].value;
  expect(setLanguageCode).toHaveBeenCalledWith(auth, 'pt-BR');
  expect(sendPasswordResetEmail).toHaveBeenCalledWith(auth, 'henrique@example.com');
});

it('propaga a falha do Firebase para a tela tratar sem confirmar sucesso', async () => {
  const erro = { code: 'auth/network-request-failed' };
  jest.mocked(sendPasswordResetEmail).mockRejectedValueOnce(erro);
  await expect(recuperarSenha('henrique@example.com')).rejects.toBe(erro);
});
