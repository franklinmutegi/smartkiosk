import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';

import Settings from '../screens/settingsScreen';
import ViewProfile from '../screens/viewProfileScreen';
import EditProfile from '../screens/editProfileScreen';

const Stack = createStackNavigator();

export default function SettingsStack() {
  return (
    <Stack.Navigator initialRouteName='Settings' screenOptions={{ headerShown: false }}>
      <Stack.Screen name='Settings' component={Settings} />
      <Stack.Screen name='ViewProfile' component={ViewProfile} />
      <Stack.Screen name='EditProfile' component={EditProfile} />
    </Stack.Navigator>
  );
}