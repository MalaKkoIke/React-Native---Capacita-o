import { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { AuthContext } from '../assets/contexts/auth-context';
import { MovimentacoesProvider } from '../assets/contexts/transactions-context';
import { AppTabs, type AppTabParamList } from './app-tabs';

export type AppStackParamList = {
  Principal: NavigatorScreenParams<AppTabParamList> | undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppRoutes() {
  const contexto = useContext(AuthContext);
  if (contexto === undefined) {
    throw new Error('AppRoutes precisa estar dentro do AuthProvider.');
  }
  if (!contexto.usuario) {
    return null;
  }

  return (
    <MovimentacoesProvider key={contexto.usuario.uid} usuarioId={contexto.usuario.uid}>
      <Stack.Navigator screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#F0FDF4' },
      }}>
        <Stack.Screen name="Principal" component={AppTabs} />
      </Stack.Navigator>
    </MovimentacoesProvider>
  );
}