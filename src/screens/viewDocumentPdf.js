import React, { useContext, useState,useEffect  } from 'react';
import { StyleSheet, View,Alert, Image,Text, ImageBackground } from 'react-native';
import { IconButton, Title } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
//import ReactNativePdf from 'react-native-pdf'

import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import { AuthContext } from '../context/authProvider';
import { auth, app } from '../firebase';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';

const image = require('../assets/background4.jpg');

export default function ViewDocumentPdf({ navigation }) {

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
  const [documentUrl,setDocumentUrl] = useState('');
  const PdfResource = { uri: documentUrl, cache: true };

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
        setDocumentUrl(dataObj.documenturl);     
      
      }
    }
    getUserInfo();
  },[documentUrl]);

 
  return (
    <View style={styles.container}>
    <ImageBackground source={image} style={styles.image}>
    <View style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Document Details for, {clientFirstName}</Text>
      <Text style={styles.titleText1}>Document Path, {PdfResource}</Text>
    </View>
    <ReactNativePdf         
        source={PdfResource}       
/>
    <View style={styles.cardd}>
    <FormButton
        title='Accept Documents'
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
    flex: 1, 
    justifyContent: 'center',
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
    elevation: 7,
    padding: 10,
    margin: 2,
    width: '90%',
    alignItems: 'center',
  },
  card: {    
    borderRadius: 5,
    backgroundColor: '#ffffff',    
    elevation: 5,
    padding: 15,
    marginTop: 5,
    width: '90%',
    alignItems: 'flex-start',    
  },
  
  cardc: {    
    borderRadius: 25,
    backgroundColor: 'white',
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
    elevation: 5,
    paddingTop: 25,
    padding: 10,
    marginTop: 5,
    width: '60%',
    alignItems: 'center',    
  },
});