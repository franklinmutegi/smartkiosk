import React, { useContext, useState,useEffect  } from 'react';
import { StyleSheet, View,Alert, Image,Text,ImageBackground } from 'react-native';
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

export default function BusinessProfile({ route,navigation }) {

  const { item} = route.params; 

  const [transporterUid,setTransporterUid] = useState(item);
  const [transporterId,setTransporterId] = useState(0);
  const [transporterFirstName,setTransporterFirstName] = useState('');
  const [transporterOtherNames,setTransporterOtherNames] = useState('');
  const [transporterCompanyName,setTransporterCompanyName] = useState('');
  const [transporterPhoneNo,setTransporterPhoneNo] = useState(0);
  const [transporterEmail,setTransporterEmail] = useState('');
  const [transporterDesignation,setTransporterDesignation] = useState('');
  const [transporterImageUrl,setTransporterImageUrl] = useState('');

  const { logout } = useContext(AuthContext);

  firebase.initializeApp(keys.firebaseConfig);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  const [receivedBidNo, setReceivedBidNo] = useState(item);
 
  useEffect(() => {
    async function getUserInfo(){

      firebase.initializeApp(keys.firebaseConfig);

      let doc = await firebase
      .firestore()
      .collection('users')
      .doc(transporterUid)
      .get();

      if (!doc.exists){
        Alert.alert('No user data found!')
      } else {
        let dataObj = doc.data();
        setTransporterId(dataObj.userid);
        setTransporterFirstName(dataObj.firstName);
        setTransporterOtherNames(dataObj.othernames);
        setTransporterCompanyName(dataObj.companyname);
        setTransporterPhoneNo(dataObj.phoneno);
        setTransporterEmail(dataObj.email);
        setTransporterDesignation(dataObj.designation);  
        setTransporterImageUrl(dataObj.imageurl);      
      
      }
    }
    getUserInfo();
  },[]);

 
  return (
    <View style={styles.container}>
      <ImageBackground source={image} style={styles.image}>
      <View style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Transporter Profile Details</Text>
    </View>
    <View style={styles.cardc}>       
    {transporterImageUrl && (<Image source={{uri: transporterImageUrl}} style={{width: 100, height: 100, borderRadius: 100}} />)} 
      <Text style={styles.titleText}>{transporterCompanyName}</Text>
      </View>
     <View style={styles.card}>
      <Text style={styles.titleText}>USER ID________: {transporterId}</Text>
      <Text style={styles.titleText}>FIRST NAME___: {transporterFirstName}</Text>
      <Text style={styles.titleText}>OTHER NAMES: {transporterOtherNames}</Text>
      <Text style={styles.titleText}>PHONE NO____: {transporterPhoneNo}</Text>
      <Text style={styles.titleText}>Email__________: {transporterEmail}</Text>
      <Text style={styles.titleText}>DESIGNATION: {transporterDesignation}</Text>     
    </View>
    <View style={styles.cardd}>
       <FormButton
        title='Go Back'
        icon='arrow-left-circle'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={() => navigation.navigate('ViewTransporter')}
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