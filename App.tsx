import { NavigationContainer } from '@react-navigation/native';
import { AuthRoutes } from './src/routes/authroutes';

export default function App() {
  return (
    <NavigationContainer>
      <AuthRoutes />
    </NavigationContainer>
  );
}