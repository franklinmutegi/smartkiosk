import { createStackNavigator } from '@react-navigation/stack';
import React, {useEffect} from 'react';

import LoginScreen from '../screens/loginScreen';
import BusinessStack from './businessStack';

const Stack = createStackNavigator();

  export default function BusinessStartStack() {
  
    return (
      <Stack.Navigator initialRouteName='BusinessStack' screenOptions={{ headerShown: false }}>
        <Stack.Screen name='BusinessStack' component={BusinessStack} /> 
        <Stack.Screen name='Login' component={LoginScreen} /> 
      </Stack.Navigator>
    );
  }