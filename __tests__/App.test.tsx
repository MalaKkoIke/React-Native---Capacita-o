import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { onAuthStateChanged } from '@react-native-firebase/auth';
import type { User } from '@react-native-firebase/auth';
import App from '../App';

jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('../src/routes/authroutes', () => ({ AuthRoutes: () => 'Entrada' }));
jest.mock('../src/routes/approutes', () => ({ AppRoutes: () => 'Home' }));
jest.mock('@react-native-firebase/auth', () => ({
  getAuth: jest.fn(() => ({})),
  onAuthStateChanged: jest.fn(),
}));

test('aguarda a sessão, alterna os fluxos e cancela a escuta ao desmontar', async () => {
  let informarSessao!: (usuario: User | null) => void;
  const cancelar = jest.fn();
  jest.mocked(onAuthStateChanged).mockImplementation((_auth, receber) => {
    if (typeof receber !== 'function') { throw new Error('Callback esperado no teste.'); }
    informarSessao = receber;
    return cancelar;
  });
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  try {
    await act(async () => { renderer = ReactTestRenderer.create(<App />); });
    expect(renderer.toJSON()).toBeNull();
    expect(onAuthStateChanged).toHaveBeenCalledTimes(1);
    act(() => { informarSessao(null); });
    expect(renderer.toJSON()).toBe('Entrada');
    act(() => { informarSessao({ uid: 'usuario-teste' } as User); });
    expect(renderer.toJSON()).toBe('Home');
    act(() => { informarSessao(null); });
    expect(renderer.toJSON()).toBe('Entrada');
    expect(onAuthStateChanged).toHaveBeenCalledTimes(1);
  } finally {
    act(() => { renderer?.unmount(); });
  }
  expect(cancelar).toHaveBeenCalledTimes(1);
});
