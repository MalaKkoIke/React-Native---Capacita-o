import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/login-screen';
import { RegisterScreen } from '../screens/register-screen';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthRoutes() {
  return (
    <Stack.Navigator initialRouteName="Login">
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          title: 'Cadastro',
          headerStyle: { backgroundColor: '#BBF7D0' },
          headerTintColor: '#14532D',
          headerShadowVisible: false,
        }}
      />
    </Stack.Navigator>
  );
}
