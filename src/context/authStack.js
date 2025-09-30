import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';

import LoginScreen from '../screens/loginScreen';
import SignupScreen from '../screens/signupScreen';
import WelcomeScreen from '../screens/welcomeScreen';
import businessStack from './businessStack';
import StartScreen from '../screens/startScreen';
import ClientStack from './clientStack';

const Stack = createStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator initialRouteName='Login' screenOptions={{ headerShown: false}}>
      <Stack.Screen name='Login' component={LoginScreen} />
      <Stack.Screen name='Signup' component={SignupScreen} />
      <Stack.Screen name='WelcomeScreen' component={WelcomeScreen} />
       <Stack.Screen name='StartScreen' component={StartScreen} />
      <Stack.Screen name='ClientStack' component={ClientStack} />
      <Stack.Screen name='BusinessStack' component={businessStack} />
    </Stack.Navigator>
  );
}
