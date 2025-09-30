import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence
} from 'firebase/auth';

// Replace this with your Firebase SDK config snippet
const firebaseConfig = {
   // databaseURL:'https://translink-6054a.firebaseio.com',
    apiKey: "AIzaSyBmGK81L3sTXxZ2u5v_avWcpYMa4lYoww8",
    authDomain: "translink-6054a.firebaseapp.com",
    projectId: "translink-6054a",
    storageBucket: "translink-6054a.appspot.com",
    messagingSenderId: "277781958380",
    appId: "1:277781958380:web:8e88925d448f223f7f9fc9",
    measurementId: "G-QXTXBQMHHB"  
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export { auth, app };