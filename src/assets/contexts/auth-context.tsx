import { createContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import type { User } from '@react-native-firebase/auth';

type AuthContextProps = {
  usuario: User | null;
  inicializando: boolean;
  atualizarUsuario: (usuario: User | null) => void;
};

export const AuthContext =
  createContext<AuthContextProps | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [inicializando, setInicializando] = useState(true);

  useEffect(() => {
    const cancelarEscuta = onAuthStateChanged(getAuth(), (usuarioAtual) => {
      setUsuario(usuarioAtual);
      setInicializando(false);
    });

    return cancelarEscuta;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        inicializando,
        atualizarUsuario: setUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
