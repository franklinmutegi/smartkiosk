import React, { createContext, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { StyleSheet, View,Alert, Image,Text, ImageBackground,ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { auth, app } from '../firebase';
//import { chatkitty } from '../chatkitty';
import keys from './keys';
import firebase from "firebase/compat/app";
//import * as firebase from 'firebase'
import "firebase/compat/firestore";

export const AuthContext = createContext({});
firebase.initializeApp(keys.firebaseConfig);
//const firebase1 = require('firebase-admin');

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  //const navigation = useNavigation();

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        setLoading,
        login: async (email, password) => {
          setLoading(true);

          try {
            const userCredential = await signInWithEmailAndPassword(auth,
              email, password);    
                  

            // Signed-in Firebase user
            const currentUser = userCredential.user;
            console.log('idc',user,'ida',currentUser.id)

            const idtoken =  await currentUser.getIdToken();
                 
            const result = await chatkitty.startSession({
              username: currentUser.uid,
              authParams: {
                idToken: await currentUser.getIdToken()
              }
            });

            if (result.failed) {
              console.log('could not login to chatkitty');
            }
          } catch (error) {
           // console.error(error);
            Alert.alert('Login Error',error.message.toString(),[{text: 'Ok'},],{ cancelable: false });  
          } finally {
            setLoading(false);
            // Alert.alert('Success','Login Completed!',[{text: 'Ok',onPress: () => 
              //        navigation.navigate('WelcomeScreen'),},],{ cancelable: false });
          }
        },

        register: async (displayName, email, password) => {
          setLoading(true);

          try {
            const userCredential = await createUserWithEmailAndPassword(
              auth, email, password);

            await updateProfile(auth.currentUser, {
              displayName: displayName
            });

            const currentUser = userCredential.user;

            // Register User in FireStore

            firebase.initializeApp(keys.firebaseConfig);

            const db = firebase.firestore();
                   db.collection("userssmartkiosk")
                     .doc(currentUser.uid)
                    .set({
                          email: currentUser.email,                           
                           designation:'',
                           firstname:currentUser.displayName,
                         });
                    console.log(email, displayName);
                    
         // Signed-in Firebase user
           
            const startSessionResult = await chatkitty.startSession({
              username: currentUser.uid,
              userdisplayname:currentUser.displayName,
              authParams: {
                idToken: await currentUser.getIdToken()
              }
            });

            if (startSessionResult.failed) {
              console.log('Could not sign up');
            }
          } catch (error) {
           // console.error(error);
            Alert.alert('Signup Error',error.message.toString(),[{text: 'Ok'},],{ cancelable: false });  
          } finally {
            setLoading(false);
          }
        },
        logout: async () => {
          setLoading(false);
          try {
            setUser(null);
            //await chatkitty.endSession();
          } catch (error) {
            console.error(error);
          }
        }
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};