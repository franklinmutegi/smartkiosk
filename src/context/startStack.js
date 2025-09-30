import { createStackNavigator } from '@react-navigation/stack';
import React, {useEffect} from 'react';

//import StartScreen from '../screens/startScreen';
import LoginScreen from '../screens/loginScreen';
//import ClientStack from './clientStack';
//import BusinessStack from './businessStack';


const Stack = createStackNavigator();

export default function StartStack() {
  
    return (
      <Stack.Navigator initialRouteName='StartScreen' screenOptions={{ headerShown: false }}>
        <Stack.Screen name='StartScreen' component={StartScreen} />  
        <Stack.Screen name='ClientStack' component={ClientStack} /> 
        <Stack.Screen name='BusinessStack' component={BusinessStack} /> 
        <Stack.Screen name='Login' component={LoginScreen} /> 
      </Stack.Navigator>
    ); 
  }

  function ClientStartStack() {
  
    return (
      <Stack.Navigator initialRouteName='HomeStack' screenOptions={{ headerShown: false }}>
        <Stack.Screen name='HomeStack' component={HomeStack} /> 
        <Stack.Screen name='Login' component={LoginScreen} /> 
      </Stack.Navigator>
    );
  }
  