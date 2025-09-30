import { createStackNavigator } from '@react-navigation/stack';
//import React from 'react';
import { IconButton } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

import BrowseChannelsScreen from '../screens/browseChannelsScreen';
import ChatScreen from '../screens/chatScreen';
import CreateChannelScreen from '../screens/createChannelScreen';
import ChatHomeScreen from '../screens/chathomeScreen';
import { chatkitty, channelDisplayName } from '../chatkitty';
import React, { useContext, useEffect } from 'react';
import { NotificationContext } from './notificationProvider';


const ChatStack = createStackNavigator();
const ModalStack = createStackNavigator();

export default function ChatHomeStack() {

    const {registerForPushNotifications, sendNotification} = useContext(NotificationContext);

    useEffect(()=> {
      registerForPushNotifications();
  
      chatkitty.onNotificationReceived(async (notification) => {
        await sendNotification({
          title: notification.title,
          body: notification.body
        });
      });
    }, []);

  return (
    <ModalStack.Navigator screenOptions={{ headerShown: false }}>
      <ModalStack.Screen name='ChatApp' component={ChatComponent} />
      <ModalStack.Screen name='CreateChannel' component={CreateChannelScreen} />
    </ModalStack.Navigator>
  );
}

function ChatComponent() {
  return (
    <ChatStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#5b3a70'
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontSize: 22
        },
        headerShown: false,
      }}
    >
      <ChatStack.Screen
        name='Home'
        component={ChatHomeScreen}
        options={({ navigation }) => ({
          headerRight: () => (
            <IconButton
              icon='plus'
              size={28}
              iconColor='#ffffff'
              onPress={() => navigation.navigate('BrowseChannels')}
            />
          )
        })}
      />
      <ChatStack.Screen
        name='BrowseChannels'
        component={BrowseChannelsScreen}
        options={({ navigation }) => ({
          headerRight: () => (
            <IconButton
              icon='plus'
              size={28}
              iconColor='#ffffff'
              onPress={() => navigation.navigate('CreateChannel')}
            />
          )
        })}
      />
      <ChatStack.Screen
        name='Chat'
        component={ChatScreen}
        options={({ route }) => ({
            title: channelDisplayName(route.params.channel)
        })}
      />
    </ChatStack.Navigator>
  );
}