import React, { useContext, useState } from 'react';
import { ImageBackground,StyleSheet,Dimensions, View } from 'react-native';
import { IconButton, Title, TextInput } from 'react-native-paper';
import { Asset } from 'expo-asset';
import { StatusBar } from 'expo-status-bar';

import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import Loading from '../components/loading';
import { AuthContext } from '../context/authProvider';

const image = require('../assets/background9.jpg');
const { width, height } = Dimensions.get('screen');
export default function SignupScreen({ navigation }) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');  
  const [securePassword, setSecurePassWord] = useState(true);
  
  const { register, loading } = useContext(AuthContext);

  if (loading) {
    return <Loading />;
  }

  async function SecurePassword(securePassword) {
    if (securePassword){
      setSecurePassWord(false)
    }
    if (!securePassword){
      setSecurePassWord(true)
    }
   }
  return (
    <View style={styles.container}>
    <ImageBackground source={image} style={styles.image}>
    <View style={styles.container1}>
    <View style={styles.cardn}>
      <Title style={styles.titleText}>Let's get started!</Title>
      <FormInput
        labelName='Display Name'
        value={displayName}
        autoCapitalize='none'
        onChangeText={(userDisplayName) => setDisplayName(userDisplayName)}
      />
      <FormInput
        labelName='Email'
        value={email}
        autoCapitalize='none'
        onChangeText={(userEmail) => setEmail(userEmail)}
      />
    <TextInput style={styles.input}
            label='Password'
            numberOfLines={1}
            value={password}
            secureTextEntry={securePassword}
            onChangeText={(userPassword) => setPassword(userPassword)}
            right ={securePassword?<TextInput.Icon icon='eye-off' 
                    onPress={() => {SecurePassword(securePassword)}}/>
                    :<TextInput.Icon icon='eye' 
                    onPress={() => {SecurePassword(securePassword)}}/>}
          />
      <FormButton
        title='Signup'
        modeValue='outlined'
        icon= 'account-plus'
        labelStyle={styles.loginButtonLabel}
        onPress={() => register(displayName, email, password)}
      />
      <IconButton
        icon='keyboard-backspace'
        visible = {false}
        size={25}
        style={styles.navButton}
        iconColor='white'
        onPress={() => navigation.goBack()}
      />
   </View>
      </View>
    </ImageBackground>
    <StatusBar translucent={true} backgroundColor='transparent' style='light' /> 
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,    
    justifyContent: 'center',
  },
  container1: {
    backgroundColor: 'transparent',        
    justifyContent: 'center',
    alignItems: 'center',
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
    fontSize: 20,
    color:'white'
  },
  navButtonText: {
    fontSize: 18
  },
  navButton: {
    marginTop: 10,
    color:'white'
  },
  cardn: {    
    borderRadius: 5,
    backgroundColor: 'rgba(166, 19, 224, 0.4)',
    shadowColor: '#ffffff',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 0,
    padding: 10,
    paddingTop: 15,
    marginTop: 5,
    width: '80%',
    alignItems: 'center',    
  },
  input: {
    marginTop: 5,
    marginBottom: 5,
    width: width / 1.5,
    height: height / 15
  }
});