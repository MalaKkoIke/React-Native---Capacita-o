import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { HomeScreen } from '../screens/home-screen';
import { TransactionsScreen } from '../screens/transactions-screen';
import { navigationStyles } from '../styles/navigation-styles';

export type AppTabParamList = {
  Inicio: undefined;
  Movimentacoes: undefined;
};

const Tab = createBottomTabNavigator<AppTabParamList>();

function IconeInicio({ color }: { color: string }) {
  return (
    <View style={navigationStyles.icone} accessible={false}>
      <View style={[navigationStyles.telhado, { borderColor: color }]} />
      <View style={[navigationStyles.casa, { borderColor: color }]} />
    </View>
  );
}

function IconeMovimentacoes({ color }: { color: string }) {
  return (
    <View style={navigationStyles.icone} accessible={false}>
      <View style={[navigationStyles.linhaLista, { backgroundColor: color }]} />
      <View style={[navigationStyles.linhaLista, { backgroundColor: color }]} />
      <View style={[navigationStyles.linhaLista, { backgroundColor: color }]} />
    </View>
  );
}

export function AppTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      initialRouteName="Inicio"
      backBehavior="initialRoute"
      detachInactiveScreens
      screenOptions={{
        headerShown: false,
        lazy: true,
        freezeOnBlur: false,
        animation: 'none',
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: '#087A35',
        tabBarInactiveTintColor: '#6A7F70',
        tabBarLabelStyle: navigationStyles.rotulo,
        sceneStyle: { backgroundColor: '#F0FDF4' },
        tabBarStyle: [
          navigationStyles.barra,
          { height: 60 + insets.bottom, paddingBottom: insets.bottom || 8 },
        ],
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{ title: 'Início', tabBarIcon: IconeInicio }}
      />
      <Tab.Screen
        name="Movimentacoes"
        component={TransactionsScreen}
        options={{ title: 'Movimentações', tabBarIcon: IconeMovimentacoes }}
      />
    </Tab.Navigator>
  );
}