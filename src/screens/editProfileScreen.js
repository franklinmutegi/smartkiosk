import React, { useContext, useState,useEffect  } from 'react';
import { StyleSheet, View,Alert, Image,Text, ImageBackground,ScrollView } from 'react-native';
import { IconButton, Title } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import Loading from '../components/loading.js';
import { AuthContext } from '../context/authProvider';
import { auth, app } from '../firebase';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import "firebase/compat/storage"

import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

const image = require('../assets/background4.jpg');

export default function EditProfile({ navigation }) {

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  const [loading, setLoading] = useState(false);

  const [clientUid,setClientUid] = useState(currentUserUID);
  const [clientId,setClientId] = useState(0);
  const [clientFirstName,setClientFirstName] = useState('');
  const [clientOtherNames,setClientOtherNames] = useState('');
  const [clientCompanyName,setClientCompanyName] = useState('');
  const [clientPhoneNo,setClientPhoneNo] = useState(0);
  const [clientEmail,setClientEmail] = useState('');
  const [clientDesignation,setClientDesignation] = useState('');
  const [clientImageUrl,setClientImageUrl] = useState('');

  const [imgUrl, setImgUrl] = useState('');
  const [dest, setDest] = useState('');
  const imgDir = FileSystem.documentDirectory + 'images/'; 
  const [imageurl, setimageurl] =useState(''); 

  const { logout } = useContext(AuthContext);

  firebase.initializeApp(keys.firebaseConfig);
  const storage = firebase.storage;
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
      
      }
    }
    getUserInfo();
  },[]);

  async function saveChanges() {
   
    const db = firebase.firestore();
           db.collection("users")
             .doc(currentUser.uid)
            .set({
                  firstName:clientFirstName,
                  othernames: clientOtherNames,                 
                  phoneno: clientPhoneNo,               
                  
                 },{merge:true});  

        Alert.alert('Success','Profile Changes Updated!',[{text: 'Ok',onPress: () => 
             navigation.navigate('ViewProfile'),},],{ cancelable: false });                            
  }

  //handle image upload

  const handleSelectImage = async () => {

    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All, allowsEditing: true, quality: 1,
    });
    //console.log(result);

    if (!result.canceled) {
      setImgUrl(result.assets[0].uri);
      setClientImageUrl(result.assets[0].uri);
      saveImage (result.assets[0].uri);
    }
  };

  const saveImage = async (imgUrl) => {
    
    setLoading(true);

    await ensureDirExists();
    const filename = currentUserUID + '.jpeg';
    const destination = imgDir + filename;
    setDest(destination);
    await FileSystem.copyAsync({ from: imgUrl, to: destination });
    console.log('path to file/image url', destination);
    uploadProfileImage(destination);

  };

  const ensureDirExists = async () => {
    const dirInfo = await FileSystem.getInfoAsync(imgDir);
   
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(imgDir, { intermediates: true });
    }
  };

  async function uploadProfileImage(destination) {

    try {
    const img = await fetch (destination);
    const bytes = await img.blob();

    const reference = storage().ref('images/'+currentUserUID+'.jpeg')

    //const pathToFile = destination;
          // uploads file
          await reference.put(bytes);
          const task = reference.put(bytes);

          task.on('state_changed', taskSnapshot => {
            console.log(`${taskSnapshot.bytesTransferred} transferred out of ${taskSnapshot.totalBytes}`);
          });
          
          task.then(() => {
            console.log('Image uploaded to the bucket!');
            setLoading(false);
            Alert.alert('Success','Profile image Updated!',[{text: 'Ok'},],{ cancelable: false }); 

          });
           
          const url = await storage().ref('images/'+currentUserUID+'.jpeg').getDownloadURL();
          console.log('the image is here',url)
          
          uploadImageUrl(url);

        } catch (error) {
          console.error(error);
        } finally {
         
        }
  }

  async function uploadImageUrl(url) {
    
    setimageurl(url);
    updateWorkTicket(url);
    updateReceivedBidTicket(url); 
    updateSubmittedBidTicket (url);

    const db3 = firebase.firestore();
    db3.collection("users")
    .doc(currentUser.uid)
     .set({                   
           imageurl: url, 
           imageuploaded:true,             
          },{merge:true});

            
  }

  async function updateWorkTicket(url) {
    const db2 = firebase.firestore();
    db2.collection('users/'+currentUserUID+'/workticket')
      .doc('1')
     .set({                   
           imageurl: url,                        
          },{merge:true});
          
     
  }

  async function updateReceivedBidTicket(url) {
    
    const db2 = firebase.firestore();
    db2.collection('users/'+currentUserUID+'/receivedbidticket')
      .doc('1')
     .set({                   
           imageurl: url,                
          },{merge:true}); 
            
  }

  async function updateSubmittedBidTicket (url) {

    const db2 = firebase.firestore();
    db2.collection('users/'+currentUserUID+'/submittedbidticket')
      .doc('1')
     .set({  
           imageurl: url,                 
          },{merge:true});

          console.log('the submitted image is here',url)
          
    
  }

  if (loading) {
    return <Loading />;
  }

  return (
    <ScrollView>
    <View style={styles.container}>
    <ImageBackground source={image} style={styles.image}>
    <View style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Profile Details for, {clientFirstName}</Text>
    </View>
    <View style={styles.cardc}>       
    {clientImageUrl && (<Image source={{uri: clientImageUrl}} style={{width: 100, height: 100, borderRadius: 100}} />)} 
    <FormButton
        title='Change Image'
        modeValue='outlined'
        icon= 'image-search'
        labelStyle={styles.navButtonText}
        onPress={handleSelectImage}
      />
      </View>
         <View style={styles.card}>
         <Text style={styles.titleText}>COMPANY NAME: {clientCompanyName}</Text>
         <Text style={styles.titleText}>USER ID_________: {clientId}</Text>     
         <Text style={styles.titleText}>Email____________: {clientEmail}</Text>
         <Text style={styles.titleText}>DESIGNATION___: {clientDesignation}</Text> 
      </View>
      <View style={styles.cardd}> 
      <FormInput
        labelName='First Name'
        value={clientFirstName}
        autoCapitalize='none'
        onChangeText={(firstname) => setClientFirstName(firstname)}
      />
      <FormInput
        labelName='Other Names'
        value={clientOtherNames}
        autoCapitalize='none'
        onChangeText={(othernames) => setClientOtherNames(othernames)}
      />
      <FormInput
        labelName='Phone no.'
        value={clientPhoneNo}
        autoCapitalize='none'
        onChangeText={(phoneno) => setClientPhoneNo(phoneno)}
      />
      </View>  
   
    <View style={[styles.cardd,{width: '60%',}]}>
    <FormButton
        title='Save Changes'
        icon='file-upload'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={saveChanges}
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
    </View>
     <StatusBar translucent={true} backgroundColor='transparent' style='light' /> 
    </ScrollView>
  );
}

const styles = StyleSheet.create({
container: {
    backgroundColor: '#f5f5f5',
    flex: 1,    
    justifyContent: 'center',
   paddingBottom: 0,
  },
  container1: {
    backgroundColor: 'transparent',        
    flex: 1, 
    alignItems: 'center',
    paddingBottom: 15,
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
    fontSize: 16,
    color:'purple'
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
    width: '90%',
    alignItems: 'center',    
  },
});