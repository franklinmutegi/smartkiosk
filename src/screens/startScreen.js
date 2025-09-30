import React, { useContext, useState,useEffect  } from 'react';
import { Platform,StyleSheet,Image,Modal,ImageBackground,TouchableOpacity,Text, View,Alert } from 'react-native';
import { IconButton, TextInput, Title } from 'react-native-paper';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import FormInputRef from '../components/formInputref.js';
import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import Loading from '../components/loading';
import { AuthContext } from '../context/authProvider';
import { auth, app } from '../firebase';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import "firebase/compat/storage";
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import * as DocumentPicker from 'expo-document-picker';
//import storage from '@react-native-firebase/storage';

const image = require('../assets/background4.jpg');

export default function StartScreen({ navigation }) {
  const [otherNames, setOtherNames] = useState('');
  const [phoneNo, setPhoneNo] = useState(254);
  const [companyName, setCompanyName] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [dest, setDest] = useState('');
  const imgDir = FileSystem.documentDirectory + 'images/'; 
  const docDir = FileSystem.documentDirectory + 'documents/'; 
  const [imageurl, setimageurl] =useState(''); 
  const [accountNo, setAccountNo] = useState(0);

  const { logout } = useContext(AuthContext);
  const { user,setUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();

  firebase.initializeApp(keys.firebaseConfig);
  const storage = firebase.storage;
 
  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  let name = currentUser.displayName;
  let email = currentUser.email;
  const [firstName, setFirstName] = useState(''); 
  const [userLevel,setUserLevel] = useState(0);
  const [userCompanyName, setUserCompanyName] = useState('');
  const [idNo, setIdNo] = useState(0);
  const [kraPin, setKraPin] = useState('');
  const [businessUser,setBusinessUser] = useState(false);
  const [clientUser,setClientUser] = useState(false);
  const [superUser,setSuperUser] = useState(false);
  const [minorUser,setMinorUser] = useState(false);
  const [registeredUser,setRegisteredUser] = useState(false);
  const [loadDocumentsVisible,setLoadDocumentsVisible] = useState(false);
  const [approved,setApproved] = useState(false);

  const PUSH_ENDPOINT = 'http://192.168.88.192:3000';
  const [expoPushToken, setExpoPushToken] = useState('');
  

  useEffect(() => {
    async function getUserInfo(){

      firebase.initializeApp(keys.firebaseConfig);

      let doc = await firebase
      .firestore()
      .collection('userssmartkiosk')
      .doc(currentUserUID)
      .get();

      if (!doc.exists){
        Alert.alert('No user data found!')
      } else {
        let dataObj = doc.data();
        setFirstName(dataObj.firstname); 
        setApproved(dataObj.approved);        
      }
    }
    getUserInfo();

    async function getUserLevelDetails(){

      let doc = await firebase
      .firestore()
      .collection('systemsmartkiosk/users/userlevels')
      .doc(email)
      .get();

      if (!doc.exists){
        Alert.alert('None Registered User!')
      } else {
        let dataObj = doc.data();
        setUserCompanyName(dataObj.companyname);
        setCompanyName(dataObj.companyname);
        setUserLevel(dataObj.userlevel); 
        setRegisteredUser(dataObj.registered)        
      }
    }
    getUserLevelDetails();

    async function registerPushToken(){

     registerForPushNotificationsAsync()
    .then(token => setExpoPushToken(token ?? ''))
    .catch((error) => setExpoPushToken(`${error}`))
    
    }
    registerPushToken();
    async function getUserLevel() {
      
     if (userLevel==0){
      setClientUser(true);
     }
      if (userLevel==1){
        setBusinessUser(true);
        setMinorUser(true);
        setClientUser(false);
       }
      if(userLevel==2){  
        setBusinessUser(true);
        setMinorUser(true);
        setClientUser(false);
      }
      if(userLevel==3){  
        setBusinessUser(true);
        setSuperUser(true);
        setClientUser(false);
     }
     if(userLevel==4){  
      setBusinessUser(true);
      setSuperUser(true);
      setClientUser(false);
     }
    }
    getUserLevel();
console.log('user level',userLevel,'business user',businessUser,'super user', superUser,'minor user',minorUser,'client user',clientUser)
  },[userLevel,clientUser,businessUser,superUser,minorUser]);

  //Create Business Profile

  async function createProfileBusiness() {   
    
    setLoadDocumentsVisible(true)
   
    //  Alert.alert('Attention!','Please Upload Official Documents for  '+companyName+'. Press Ok to Proceed',
     //   [{text: 'Ok',},{text: 'Cancel',}],{ cancelable: true });
   }
  // Update Business Profile

  async function updateProfileBusiness() {
    
    if (userLevel>3){
      if(registeredUser){
      updateProfileBusinessProceed();
      }else{
        Alert.alert('Attention!','The Registration of '+userCompanyName+' has not yet been Approved.',
          [{text: 'Ok',},{text: 'Cancel',}],{ cancelable: true });
     }
    }else{
      Alert.alert('Attention!','User is an Employee of '+userCompanyName+'. Press Ok to Proceed',
        [{text: 'Ok',onPress: () => updateProfileBusinessProceed(),},{text: 'Cancel',}],{ cancelable: true });
    }
  }
  async function updateProfileBusinessProceed() {
   
    const db = firebase.firestore();
           db.collection("userssmartkiosk")
             .doc(currentUser.uid)
            .set({
                  //firstName: currentUser.displayName,
                  othernames: otherNames,
                 // email: currentUser.email,
                  phoneno: phoneNo,
                  companyname: userCompanyName,
                  designation:'Business',
                  useruid:currentUserUID,
                  userlevel:userLevel,
                  expopushtoken:expoPushToken,
                 
                 },{merge:true});  

          if(userLevel==4){
                createCashSales (); 
                createSalesList();
                createOnlineSalesBusiness();
                createSalesPayments();
                createPaymentsList();
                //createClientMode();
          }
                 //uploadProfileImage(dest); 
     Alert.alert('Success','Business Profile Updated!',[{text: 'Ok',onPress: () => 
     navigation.navigate('BusinessStack'),},],{ cancelable: false });
                            
  }

  async function createCashSales() {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+companyName+'/sales')
       .doc('cashsales')
        .set({                   
           transactionid: 1000000,              
          },{merge:true});          
  }

  async function createSalesList() {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
       .doc(1000000)
        .set({                   
           transactionid: 1000000,
           clientname:currentUser.displayName,              
          },{merge:true});
    
  }

  async function createOnlineSalesBusiness() {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+companyName+'/sales')
       .doc('onlinesales')
        .set({                   
           transactionid: 2000000,              
          },{merge:true});          
  }

  async function createSalesList() {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+companyName+'/sales/onlinesales/saleslist')
       .doc(2000000)
        .set({                   
           transactionid: 2000000,
           clientname:currentUser.displayName,              
          },{merge:true});
    
  }

  async function createSalesPayments() {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+companyName+'/sales')
       .doc('payments')
        .set({                   
           paymentid: 3000000,              
          },{merge:true});          
  }

  async function createPaymentsList() {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+companyName+'/sales/payments/paymentslist')
       .doc('totalpayment')
        .set({                   
           totalpayment: 0,              
          },{merge:true});
    
  }
  //Update Client Profile for Business

   async function createClientMode() {

        let userstring = user.id .toString();
        createOnlineSales (userstring); 
        createCartList(userstring);

   }
  
   //Update Client Profile
   
  async function updateProfileClient() {
   
    let userstring = user.id .toString();
    console.log(userstring)

    const db = firebase.firestore();
           db.collection("userssmartkiosk")
             .doc(currentUser.uid)
            .set({
                  //firstName: currentUser.displayName,
                  othernames: otherNames,
                 // email: currentUser.email,
                  phoneno: phoneNo,
                  companyname: companyName,
                  designation:'Client',
                  useruid:currentUserUID,
                  expopushtoken:expoPushToken,
                 
                 },{merge:true});  

                createOnlineSales (userstring); 
                createCartList(userstring);
                  
     Alert.alert('Success','Client Profile Updated!',[{text: 'Ok',onPress: () => 
     navigation.navigate('ClientStack'),},],{ cancelable: false });
                            
  }


  async function createOnlineSales(userstring) {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+userstring+'/sales')
       .doc('onlinesales')
        .set({                   
           transactionid: 3000000,              
          },{merge:true});          
  }

  async function createCartList(userstring) {
    const db2 = firebase.firestore();
    db2.collection('systemsmartkiosk/'+userstring+'/sales/online/cartlist')
       .doc(3000000)
        .set({                   
           transactionid: 3000000,
           clientname:currentUser.displayName,              
          },{merge:true});
    
  }

// Register Notifications

function handleRegistrationError(errorMessage) {
  alert(errorMessage);
  throw new Error(errorMessage);
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      handleRegistrationError('Permission not granted to get push token for push notification!');
      return;
    }
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (!projectId) {
      handleRegistrationError('Project ID not found');
    }
    try {
      const pushTokenString = (
        await Notifications.getExpoPushTokenAsync({
          projectId,
        })
      ).data;
      console.log(pushTokenString);
      return pushTokenString;
    } catch (e) {
      handleRegistrationError(`${e}`);
    }
  } else {
    handleRegistrationError('Must use physical device for push notifications');
  }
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
    //console.log('path to file/image url', destination);
    uploadProfileImage(destination);

  };

  const ensureDirExists = async () => {
    const dirInfo = await FileSystem.getInfoAsync(imgDir);
   
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(imgDir, { intermediates: true });
    }
  };

  async function uploadProfileImage(destination) {

    const img = await fetch (destination);
    const bytes = await img.blob();

    const reference = storage().ref('imagessmartkiosk/'+currentUserUID+'.jpeg')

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
            Alert.alert('Success','Profile image Uploaded!',[{text: 'Ok'},],{ cancelable: false }); 

          });
           
          const url = await storage().ref('imagessmartkiosk/'+currentUserUID+'.jpeg').getDownloadURL();
          console.log('the image is here',url)
          
          uploadImageUrl(url);
  }

  async function uploadImageUrl(url) {
    setimageurl(url);
    const db3 = firebase.firestore();
    db3.collection("userssmartkiosk")
    .doc(currentUser.uid)
     .set({                   
           imageurl: url, 
           imageuploaded:true,             
          },{merge:true});
    
  }

  if (loading) {
    return <Loading />;
  }
  
  // Load Business Documents

    const LoadDocuments = () =>{
  
     return (       
              <Modal  transparent={true}
                      visible={loadDocumentsVisible}
                      onRequestClose={() => setLoadDocumentsVisible(false)}>
                <View  style={{ backgroundColor: 'rgba(66, 21, 172, 0.66)', flex:1}}>
                      <View style={styles.tab}>
                          <FormInputRef autoFocus={true}              
                                        labelName='Personal Id No.'
                                        keyboardType='numeric'        
                                        //value={clientName}
                                        onChangeText={(setidno) => setIdNo(setidno)}
                          />
                          <FormInputRef labelName='KRA Business PIN'        
                                        //value={clientName}
                                        onChangeText={(setkrapin) => setKraPin(setkrapin)}
                          /> 
                    <TouchableOpacity style={styles.button} onPress={()=> handleSelectFile()} >
                         <MaterialCommunityIcons name='file-import' color='white' size={20}/>
                         <Text style={styles.loginButtonLabel}>Select Document</Text>
                     </TouchableOpacity>
                    <TouchableOpacity style={styles.button} onPress={()=> createInitialBusinessProfile()} >
                         <MaterialCommunityIcons name='file-document-outline' color='white' size={20}/>
                         <Text style={styles.loginButtonLabel}>Upload Details</Text>
                     </TouchableOpacity>                       
                    </View>
                  </View>
              </Modal>        
      );
  }

  // Initiate Business Registration
  
  async function createInitialBusinessProfile() {

    setLoadDocumentsVisible(false);
   
    const db = firebase.firestore();
           db.collection("userssmartkiosk")
             .doc(currentUser.uid)
            .set({
                  othernames: otherNames,
                  phoneno: phoneNo,
                  companyname: companyName,
                  designation:'Business',
                  useruid:currentUserUID,
                  userlevel:4,
                  idno:idNo,
                  krapin:kraPin,
                  registered:true,
                  approved:false,
                 
                 },{merge:true});   
                 
                 createClientMode();
                 
     Alert.alert('Success','Business Documents Uploaded! Approval Will take About Seven Days',
      [{text: 'Ok',onPress: () => navigation.goBack(),},],{ cancelable: false });
                            
  }

  //Handle Document upload

  const handleSelectFile = async () => {
    // No permissions request is necessary for launching the image library
    let result = await DocumentPicker.getDocumentAsync();
    //console.log(result);

    if (!result.canceled) {
     // setImgUrl(result.assets[0].uri);
      saveDocument (result.assets[0].uri);
    }
  };

  const saveDocument = async (imgUrl) => {
   
    setLoading(true);

    await ensureDirExists();
    const filename = currentUserUID + '.pdf';
    const destination = docDir + filename;
   // setDest(destination);
    await FileSystem.copyAsync({ from: imgUrl, to: destination });
    //console.log('path to file/image url', destination);
    uploadProfiledocument(destination);

  };

  async function uploadProfiledocument(destination) {

    const img = await fetch (destination);
    const bytes = await img.blob();

    const reference = storage().ref('documentssmartkiosk/'+currentUserUID+'.pdf')

    //const pathToFile = destination;
          // uploads file
          await reference.put(bytes);
          const task = reference.put(bytes);

          task.on('state_changed', taskSnapshot => {
            console.log(`${taskSnapshot.bytesTransferred} transferred out of ${taskSnapshot.totalBytes}`);
          });
          
          task.then(() => {
            console.log('Document uploaded to the bucket!');
            setLoading(false);
            Alert.alert('Success','Business Document Uploaded!',[{text: 'Ok'},],{ cancelable: false }); 

          });
           
          const url = await storage().ref('documentssmartkiosk/'+currentUserUID+'.pdf').getDownloadURL();
          console.log('the document is here',url)
          
          uploadDocumentUrl(url);
  }

  async function uploadDocumentUrl(url) {
    //setimageurl(url);
    const db3 = firebase.firestore();
    db3.collection("userssmartkiosk")
    .doc(currentUser.uid)
     .set({                   
           documenturl: url, 
           documentuploaded:true,             
          },{merge:true});
    
  }

  //The Main Return

  return (
    <View style={styles.container}>
    <ImageBackground source={image} style={styles.image}>
    <View style={styles.container1}>
    <View style={styles.cardt}>
      <Title style={styles.titleText}>Update your Profile, {firstName}</Title>
      </View>
      {LoadDocuments()}
      <View style={styles.cardt}> 
      <FormInput
        labelName='Other Names'
        value={otherNames}
        autoCapitalize='none'
        onChangeText={(userOtherNames) => setOtherNames(userOtherNames)}
      />
      <FormInput
        labelName='Phone No.(start with 254)'
        value={phoneNo}
        autoCapitalize='none'
        keyboardType='numeric'
        onChangeText={(userPhoneNo) => setPhoneNo(userPhoneNo)}
      />
      <FormInput
        labelName='Company Name'
        value={companyName}
        autoCapitalize='none'
        onChangeText={(userCompanyName) => setCompanyName(userCompanyName)}        
      />
      </View>
      <View style={styles.card}>       
      {imgUrl && (<Image source={{uri: imgUrl}} style={{width: 100, height: 100, borderRadius: 60,}} /> )}
      <FormButton
        title='Select Image'
        modeValue='outlined'
        icon= 'image-plus'
        labelStyle={styles.navButtonText}
        onPress={handleSelectImage}
      />
      </View>
      {superUser?<View style={styles.cardn}> 
      <FormButton
        title='Business'
        modeValue='outlined'
        icon= 'account-plus'
        labelStyle={styles.loginButtonLabel}
        onPress={updateProfileBusiness}
      />
       <FormButton
        title='Client'
        modeValue='outlined'
        icon= 'account-plus'
        labelStyle={styles.loginButtonLabel}
        onPress={updateProfileClient}
      />
       </View>:<View></View>}
       {minorUser?<View style={styles.cardn}> 
      <FormButton
        title='Business'
        modeValue='outlined'
        icon= 'account-plus'
        labelStyle={styles.loginButtonLabel}
        onPress={updateProfileBusiness}
      />
       </View>:<View></View>}
       {clientUser?<View style={styles.cardn}> 
       <FormButton
        title='Business'
        modeValue='outlined'
        icon= 'account-plus'
        labelStyle={styles.loginButtonLabel}
        onPress={createProfileBusiness}
      />
       <FormButton
        title='Client'
        modeValue='outlined'
        icon= 'account-plus'
        labelStyle={styles.loginButtonLabel}
        onPress={updateProfileClient}
      />
       </View>:<View></View>}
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
    backgroundColor: 'rgba(18, 155, 219, 0.24)',        
    justifyContent: 'center',
    flex: 1, 
    alignItems: 'center',
  },
  image: {
    flex:1,
    resizeMode:'cover',
    justifyContent:'center',
  },
  titleText: {
    fontSize: 24,
    marginBottom: 5,
    color:'white',
  },
  loginButtonLabel: {
    fontSize: 12,
    color:'white'
  },
  navButtonText: {
    fontSize: 14,
    color:'white',
  },
  navButton: {
    marginTop: 10
  },
  titleText1: {
    fontSize: 22,
    marginBottom: 7,
  },
  cardt: {    
    borderRadius: 1,
    backgroundColor: 'rgba(166, 19, 224, 0.4)',
    elevation: 0,
    padding: 5,
    marginTop: 0,
    width: '99%',
    alignItems: 'center',
  },
  cardn: {    
    borderRadius: 2,
    backgroundColor: 'rgba(166, 19, 224, 0.4)',
    elevation: 0,
    padding: 10,
    marginTop: 0,
    width: '60%',
    alignItems: 'center',
    
  },
  card: {
    backgroundColor: 'rgba(166, 19, 224, 0.4)',
    borderRadius: 2,
    elevation:0,    
    marginTop: 1,
    width: '60%',
    alignItems: 'center',       
    paddingLeft: 10,
    paddingRight: 5,
    paddingVertical: 0,
  },
  cardc: {
    backgroundColor: 'rgba(166, 19, 224, 0.4)',
    borderRadius: 10,
    elevation:0,    
    marginTop: 10,
    width: '100%',
    alignItems: 'flex-end',       
    paddingLeft: 10,
    paddingRight: 5,
    paddingVertical: 0,
  },  
  button: {
    backgroundColor:'rgba(248, 182, 0, 0.78)', 
    borderRadius: 25,
    padding: 8,
    marginTop: 10,    
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 5,
  },  
  tab:{ 
    backgroundColor: 'rgba(18, 155, 219, 0.74)', 
    padding: 10,
    borderRadius: 5,
    margin: 5, 
    marginTop: 280,       
    alignItems: 'center',
    flexDirection: 'column',
  },
});