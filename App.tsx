import 'react-native-url-polyfill/auto';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { ListScreen } from './src/screens/ListScreen';
import { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
      <NavigationContainer>
        <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: { backgroundColor: '#98D98E' },
              headerTintColor: '#2D3E30',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
        >
          <Stack.Screen
              name="Home"
              component={WelcomeScreen}
              options={{ title: 'Inicio - Lista Colaborativa' }}
          />
          <Stack.Screen
              name="List"
              component={ListScreen}
              options={{ title: 'Tu Lista de la Compra' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
  );
}
