import { createStackNavigator } from '@react-navigation/stack';
import React, {useEffect} from 'react';

import LoginScreen from '../screens/loginScreen';
import ClientStack from './clientStack';


const Stack = createStackNavigator();

  export default function ClientStartStack() {
  
    return (
      <Stack.Navigator initialRouteName='ClientStack' screenOptions={{ headerShown: false }}>
        <Stack.Screen name='ClientStack' component={ClientStack} />           
        <Stack.Screen name='Login' component={LoginScreen} /> 
      </Stack.Navigator>
    );
  }