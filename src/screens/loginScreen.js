import React, { useContext, useState, useEffect,useRef } from 'react';
import { ImageBackground,StyleSheet,Dimensions, View,Platform, ScrollView, 
  KeyboardAvoidingView, ToastAndroid,  BackHandler, Alert, Image, TouchableOpacity } from 'react-native';
import { Title,Snackbar } from 'react-native-paper';
import { Asset } from 'expo-asset';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { useFocusEffect } from '@react-navigation/native';

import FormButton from '../components/formButton.js';
import FormInput from '../components/formInput.js';
import Loading from '../components/loading.js';
import { AuthContext } from '../context/authProvider.js';
import { auth, app,db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import WelcomeStack from '../context/welcomeStack';

const { width, height } = Dimensions.get('screen');

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
   const [loading, setLoading] = useState(false);
  const image = require('../assets/background8.jpg');
  const imagelogo = require('../assets/logo.png');
  const lastBackPress = useRef(0);

   /* useFocusEffect(
    React.useCallback(() => {
      // Clear fields on screen focus
      setEmail('');
      setPassword('');
    }, [])
  );*/
   useFocusEffect(
    React.useCallback(() => {

      // Clear fields on screen focus
      setEmail('');
      setPassword('');

       const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
         if (user) {
          navigation.navigate('WelcomeScreen');
         }
       });
   
       const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
   
       return () => {
         unsubscribeAuth();
         backHandler.remove();
       };
     }, []));
   
     const handleBackPress = () => {
       const now = Date.now();
       if (lastBackPress.current && now - lastBackPress.current < 2000) {
         BackHandler.exitApp();
         return true;
       }
   
       lastBackPress.current = now;
       ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
       return true; // prevent default behavior
     };
   
     const login = async () => {
       setLoading(true);
       try {
         const res = await signInWithEmailAndPassword(auth, email, password);
         await setDoc(doc(db, 'users', res.user.uid), {
           useruid: res.user.uid,
           email: res.user.email,
         },{merge:true});
       } catch {
         try {
           const res = await createUserWithEmailAndPassword(auth, email, password);
           await setDoc(doc(db, 'users', res.user.uid), {
             useruid: res.user.uid,
             email: res.user.email,
           },{merge:true});
         } catch (e) {
           alert(e.message);
         }
       } finally {
         setLoading(false);
       }
     };
 
  async function resetpassword() {

   if (email != '') {
    const auth = getAuth();

    sendPasswordResetEmail(auth, email)
    .then(() => {
      Alert.alert('Alert','Reset Link Sent to email Address!',[{text: 'Ok'},],{ cancelable: false });
    })
    .catch((error) =>{
      console.log(error.code, error.message, error)
    })
  }
  else{
    Alert.alert('Alert','Please enter a Valid email Address!',[{text: 'Ok'},],{ cancelable: false });
  
  }
  }

   if (loading) {
    return <Loading />;
  }

 return (
  <KeyboardAvoidingView 
    style={{ flex: 1 }} 
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
    keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0} // tweak if needed
  >
    <ScrollView 
      contentContainerStyle={{ flexGrow: 1 }} 
      keyboardShouldPersistTaps="handled"
    >
      <ImageBackground source={image} style={styles.image}>
        <View style={styles.container1}>
          <View style={styles.card}> 
            <TouchableOpacity>
              {imagelogo && (
                <Image 
                  source={imagelogo} 
                  style={{ width: 100, height: 100, borderRadius: 30 }} 
                />
              )}
            </TouchableOpacity>
          </View>   

          <View style={styles.cardn}>        
            <FormInput
              labelName='Email'
              autoFocus={true}
              value={email}
              autoCapitalize='none'
              onChangeText={setEmail}
            />
            <FormInput
              labelName='Password'
              value={password}
              secureTextEntry={true}
              onChangeText={setPassword}
            />
            <FormButton
              title='Login/Signup'
              modeValue='outlined'
              icon='login'
              labelStyle={styles.navButtonText}
              onPress={login}
            />     
            <FormButton
              title='Forgot Password'
              modeValue='text'
              icon='restart'
              labelStyle={styles.navButtonText}
              onPress={resetpassword}
            />
          </View>
        </View>
      </ImageBackground>
    </ScrollView>

    <StatusBar translucent={true} backgroundColor='transparent' style='light' /> 
  </KeyboardAvoidingView>
);
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,    
    justifyContent: 'center',
   
  },
  container1: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',        
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1, 
  },
  image: {
    flex:1,
    resizeMode:'cover',
    justifyContent:'center',
  },
  titleText: {
    fontSize: 24,
    marginBottom: 10,
    color:'white',
  },
  loginButtonLabel: {
    fontSize: 22
    
  },
  navButtonText: {
    fontSize: 14,
    color:'white'
  },
  cardn: {    
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    elevation: 0,
    padding: 10,
    paddingTop: 20,
    marginTop: 5,
    width: '80%',
    alignItems: 'center',    
  },
  card: {    
    borderRadius: 15,
    backgroundColor: 'transparent',
    shadowColor: '#ffffff',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 0,
    padding: 10,
    paddingTop: 20,
    marginTop: 5,
    marginBottom: 5,
    width: '80%',
    alignItems: 'center',    
  },
  floating:{
    borderWidth: 1,
    borderColor: 'orange',
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
    position: 'absolute',
    top: (height / 6)-50,
    right: (width / 2)-50,
    height: 100,
    backgroundColor: 'purple',
    borderRadius: 30,
  },
});