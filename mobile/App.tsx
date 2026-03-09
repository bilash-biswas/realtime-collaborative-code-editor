import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthViewModel } from './src/viewmodels/useAuthViewModel';
import { ActivityIndicator, View } from 'react-native';

import LoginScreen from './src/views/LoginScreen';
import RegisterScreen from './src/views/RegisterScreen';
import DashboardScreen from './src/views/DashboardScreen';
import RoomScreen from './src/views/RoomScreen';
import SplashScreen from './src/views/SplashScreen';
import OnboardingScreen from './src/views/OnboardingScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const { isAuthenticated, isLoading, checkAuth, hasSeenOnboarding } = useAuthViewModel();

  const [showSplash, setShowSplash] = React.useState(true);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (showSplash || isLoading) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          // Authenticated Stack
          <Stack.Group>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Room" component={RoomScreen} />
          </Stack.Group>
        ) : !hasSeenOnboarding ? (
          // Onboarding Stack
          <>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          // Unauthenticated Stack
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
