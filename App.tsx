import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MyEventsScreen } from './src/screens/MyEventsScreen';
import { AddEventScreen } from './src/screens/AddEventScreen';
import { EventDetailScreen } from './src/screens/EventDetailScreen';
import { theme } from './src/theme';
import { ensureAnonAuth } from './src/lib/auth';

export type RootStackParamList = {
  MyEvents: undefined;
  AddEvent: undefined;
  EventDetail: { eventId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  useEffect(() => {
    ensureAnonAuth().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: theme.bgHeader },
            headerTintColor: theme.text,
            headerBackTitle: 'Мои события',
            contentStyle: { backgroundColor: theme.bg },
          }}
        >
          <Stack.Screen
            name="MyEvents"
            component={MyEventsScreen}
            options={{ headerShown: false, title: 'Мои события' }}
          />
          <Stack.Screen
            name="AddEvent"
            component={AddEventScreen}
            options={{ title: 'Добавить событие' }}
          />
          <Stack.Screen
            name="EventDetail"
            component={EventDetailScreen}
            options={{ title: 'Событие' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="light" />
    </GestureHandlerRootView>
  );
}
