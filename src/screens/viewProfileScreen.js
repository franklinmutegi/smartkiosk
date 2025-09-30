import React, { useContext, useState,useEffect  } from 'react';
import { StyleSheet, View,Alert, Image,Text, ImageBackground } from 'react-native';
import { IconButton, Title } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import { AuthContext } from '../context/authProvider';
import { auth, app } from '../firebase';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';

const image = require('../assets/background4.jpg');
export default function ViewProfile({ navigation }) {

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;

  const [clientUid,setClientUid] = useState(currentUserUID);
  const [clientId,setClientId] = useState(0);
  const [clientFirstName,setClientFirstName] = useState('');
  const [clientOtherNames,setClientOtherNames] = useState('');
  const [clientCompanyName,setClientCompanyName] = useState('');
  const [clientPhoneNo,setClientPhoneNo] = useState(0);
  const [clientEmail,setClientEmail] = useState('');
  const [clientDesignation,setClientDesignation] = useState('');
  const [clientImageUrl,setClientImageUrl] = useState('');

  const { logout } = useContext(AuthContext);

  firebase.initializeApp(keys.firebaseConfig);
   useEffect(() => {
    async function getUserInfo(){

      firebase.initializeApp(keys.firebaseConfig);

      let doc = await firebase
      .firestore()
      .collection('userssmartkiosk')
      .doc(clientUid)
      .get();

      if (!doc.exists){
        Alert.alert('No user data found!')
      } else {
        let dataObj = doc.data();
        setClientId(dataObj.userid);
        setClientFirstName(dataObj.firstname);
        setClientOtherNames(dataObj.othernames);
        setClientCompanyName(dataObj.companyname);
        setClientPhoneNo(dataObj.phoneno);
        setClientEmail(dataObj.email);
        setClientDesignation(dataObj.designation);  
        setClientImageUrl(dataObj.imageurl);   
        console.log(dataObj)   
      
      }
    }
    getUserInfo();
  },[]);

 
  return (
    <View style={styles.container}>
    <ImageBackground source={image} style={styles.image}>
    <View style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Profile Details for, {clientFirstName}</Text>
    </View>
    <View style={styles.cardc}>       
    {clientImageUrl && (<Image source={{uri: clientImageUrl}} style={{width: 100, height: 100, borderRadius: 100}} />)} 
      <Text style={styles.titleText}>{clientCompanyName}</Text>
      </View>
     <View style={styles.card}>
      <Text style={styles.titleText}>USER ID________: {clientId}</Text>
      <Text style={styles.titleText}>FIRST NAME___: {clientFirstName}</Text>
      <Text style={styles.titleText}>OTHER NAMES: {clientOtherNames}</Text>
      <Text style={styles.titleText}>PHONE NO____: {clientPhoneNo}</Text>
      <Text style={styles.titleText}>Email__________: {clientEmail}</Text>
      <Text style={styles.titleText}>DESIGNATION_: {clientDesignation}</Text>     
    </View>
    <View style={styles.cardd}>
    <FormButton
        title='Edit Profile'
        icon='account-edit'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={() => navigation.navigate('EditProfile')}
      />
       <FormButton
        title='Go Back'
        icon='arrow-left-circle'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={() => navigation.navigate('Settings')}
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
    flex: 1, 
    alignItems: 'center',
  },
  image: {
    flex:1,
    resizeMode:'cover',
    justifyContent:'center',
  },
  titleText1: {
    fontSize: 22,
    marginBottom: 7,
    color:'white'
  },
  titleText: {
    fontSize: 16,
    marginBottom: 5,
    borderRadius: 2,
    elevation: 0,
    padding: 2,
    fontWeight:'300'
  },
  loginButtonLabel: {
    fontSize: 16,
    color:'white'
  },
  navButtonText: {
    fontSize: 18
  },
  navButton: {
    marginTop: 5
  },
  cardt: {    
    borderRadius: 0,
    backgroundColor: 'transparent',
    shadowColor: 'white',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 7,
    padding: 10,
    margin: 2,
    width: '90%',
    alignItems: 'center',
  },
  card: {    
    borderRadius: 5,
    backgroundColor: '#ffffff',
    shadowColor: '#5b3a70',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    padding: 15,
    marginTop: 5,
    width: '90%',
    alignItems: 'flex-start',
    
  },
  
  cardc: {    
    borderRadius: 25,
    backgroundColor: 'white',
    shadowColor: 'purple',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 12,
    paddingTop: 25,
    padding: 10,
    marginTop: 5,
    width: '60%',
    alignItems: 'center',    
  },
  cardd: {    
    borderRadius: 5,
    backgroundColor: 'transparent',
    shadowColor: 'white',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    paddingTop: 25,
    padding: 10,
    marginTop: 5,
    width: '60%',
    alignItems: 'center',    
  },
});