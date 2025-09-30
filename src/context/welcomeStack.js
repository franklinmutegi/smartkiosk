import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';

import WelcomeScreen from '../screens/welcomeScreen';
import StartStack from './startStack';
import LoginScreen from '../screens/loginScreen';
import BusinessStartStack from './businessstartStack';
import ClientStartStack from './clientstartStack';

const Stack = createStackNavigator();

export default function WelcomeStack() {
    return (
    <Stack.Navigator initialRouteName='WelcomeScreen' screenOptions={{ headerShown: false }}>
      <Stack.Screen name='WelcomeScreen' component={WelcomeScreen} /> 
      <Stack.Screen name='StartStack' component={StartStack} />
      <Stack.Screen name='BusinessStartStack' component={BusinessStartStack} />
      <Stack.Screen name='ClientStartStack' component={ClientStartStack} /> 
      <Stack.Screen name='Login' component={LoginScreen} />      
    </Stack.Navigator>
  );
}
 
   

  
