import { useContext } from 'react';
import { AuthContext } from '../assets/contexts/auth-context';
import { AuthRoutes } from './authroutes';
import { AppRoutes } from './approutes';

export function Routes() {
  const contexto = useContext(AuthContext);

  if (contexto === undefined) {
    throw new Error('Routes precisa estar dentro do AuthProvider.');
  }

  const { usuario, inicializando } = contexto;

  if (inicializando) {
    return null;
  }

  return usuario ? <AppRoutes /> : <AuthRoutes />;
}