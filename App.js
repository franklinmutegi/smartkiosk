
import React, { useContext, useState,useEffect  } from 'react';
import Providers from './src/context';
import * as Notifications from 'expo-notifications';

require('dotenv').config();
export default function App() {
  useEffect(() => {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    const subscription = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    return () => subscription.remove();
  }, []);

  return <Providers />;
}
