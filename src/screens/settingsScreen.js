import React, { useContext, useState,useEffect ,useRef } from 'react';
import { FlatList,StyleSheet, Modal,Image, View,Alert, TouchableOpacity,Text, ImageBackground } from 'react-native';
import { IconButton, Title, RadioButton } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import { AuthContext } from '../context/authProvider';
import { auth, app } from '../firebase';
import * as WebBrowser from 'expo-web-browser';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';


const image = require('../assets/background4.jpg');
const imageclient = require('../assets/smartshopclient.png');
export default function Settings({ navigation }) {

    const { logout } = useContext(AuthContext);

  firebase.initializeApp(keys.firebaseConfig);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  let currentUserName = auth.currentUser.displayName

    const [data, setData] = useState ([]);  
    const [clientUid,setClientUid] = useState(currentUserUID);
    const [companyName,setCompanyName] = useState('');
    const [userLevel,setUserLevel] = useState(0);
    const [configUser,setConfigUser] = useState(false);
    const [email,setEmail] = useState(null);
    const [newUserLevel,setNewUserLevel] = useState(0);    
    const [newUserLevelName,setNewUserLevelName] = useState(0);
    const [documentUrl,setDocumentUrl] = useState('');
    const [newUserShow,setNewUserShow] = useState(false);
    const [userStatusShow,setUserStatusShow] = useState(false);    
    const [selectOptionVisible, setSelectOptionVisible] = useState(false);
    const [userUid,setUserUid] = useState(false);
    const [userFirstname,setUserFirstname] = useState(false);
    const [userApprovedLevel,setUserApprovedLevel] = useState(false);

      const PUSH_ENDPOINT = 'http://192.168.88.192:3000';
      const [serverUrl, setServerUrl] = useState('');
      const [expoPushToken, setExpoPushToken] = useState('');
      const [pushTokens, setPushTokens] = useState([]);
      const [notification, setNotification] = useState(null);
      const notificationListener = useRef();
      const responseListener = useRef();

      var date = new Date().getDate();
      var month = new Date().getMonth()+1;
      var year = new Date().getFullYear();
      var hour = new Date().getHours();
      var min = new Date().getMinutes();
      var sec = new Date().getSeconds();
      var currentdate = year.toString()+'-'+month.toString()+'-'+date.toString();
      var currenttime = hour.toString()+':'+min.toString()+':'+sec.toString();
      var yearmonth =  year.toString()+month.toString();
      var today = date.toString();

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
          setCompanyName(dataObj.companyname); 
          setUserLevel(dataObj.userlevel);
          setDocumentUrl(dataObj.documenturl);     
         
        }

            let doc2 = await firebase
                       .firestore()
                       .collection('system')
                       .doc('serverconfig')
                       .get();
                 
                       if (!doc2.exists){
                         Alert.alert('Server Ngrok Url Connection Missing!')
                         //setLoading(false);
                       } else {
                         let dataObj = doc2.data();
                         setServerUrl(dataObj.paymenturl); 
                         console.log('Server Url',dataObj.paymenturl)                                
                    }
      }
      getUserInfo();

      async function getUserLevel() {
        
        if (userLevel>=3){
            setConfigUser(true);
        }else{
            setConfigUser(false);
        }
      }
      getUserLevel();

      async function getUserList(){
            
            let doc =  firebase
            .firestore()
            .collection('userssmartkiosk')
            .where('companyname','==',companyName)
            .onSnapshot(querySnapshot => {
              const users = [];
        
              querySnapshot.forEach( documentSnapshot => {
                users.push({
                  ...documentSnapshot.data(),
                  key: documentSnapshot.id,
                });
              });
        
              setData(users);
            });
          }
          getUserList();

          async function getTokenList(){
            
            let doc =  firebase
            .firestore()
            .collection('userssmartkiosk')
            .where('companyname','==',companyName)
            .onSnapshot(querySnapshot => {querySnapshot.forEach(async documentSnapshot => {
                if (documentSnapshot.data().expopushtoken) {
                await  setPushToken(documentSnapshot.data().expopushtoken);                 
                 }
              });
            });
          }
          getTokenList();

    },[userLevel,companyName,serverUrl]);

     // Load ExpoPushTokens
      async function setPushToken(expopushtoken){
        
       await (fetch(serverUrl+'/token', {
                method: 'POST',
                headers: {
                  Accept: 'application/json',
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  token: {
                    value: expopushtoken,
                  }
                }),
              }))    
              .catch((error) => console.log(`${error}`));
        
            notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
              setNotification(notification);
            });
        
            responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
              console.log(response);
            });
            //setLoading(false);
             return () => {
                  notificationListener.current &&
                    Notifications.removeNotificationSubscription(notificationListener.current);
                  responseListener.current &&
                    Notifications.removeNotificationSubscription(responseListener.current);
                };
                
      }    

       // Send Notification for User Deactivated!

    async function sendPushNotification() {
      const message = {
        title: 'User Deactivated',
        body:'User Access for '+userFirstname+' Have Been Revoked As From '+currenttime,
        data: { someData: 'great work' },
      };
    
      await fetch(serverUrl+'/message', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });
    }

    //Create New User
    const createUser = async () =>{

      if (!email) {
        Alert.alert('Please Enter a Valid email Address!')
      }

      if (!newUserLevel) {
        Alert.alert('Please Select a Valid User Level!')
      }

     let db = firebase.firestore();
     let db2 = firebase.firestore();
     
        await db.collection('systemsmartkiosk/'+companyName+'/users')
                               .doc(email)
                               .set({                               
                               email:email,
                               userlevel: parseInt(newUserLevel),
                               registered:true,                          
                              },{merge:true}); 
     
        await db2.collection('systemsmartkiosk/users/userlevels')
                               .doc(email)
                               .set({                               
                               email:email,
                               userlevel: parseInt(newUserLevel),
                               companyname:companyName, 
                               registered:true,                        
                              },{merge:true});  
     
         Alert.alert('Success','User Record Created!',[{text: 'Ok', onPress: () => 
          Reset(),},],{ cancelable: false });
      //console.log(email, 'user level', newUserLevel);
    }

    const Reset = () =>{  
      setEmail(null);
      setNewUserLevel(0);
     
    }
    
    //View Documents

     const ViewDocuments = async () => {
        await WebBrowser.openBrowserAsync(documentUrl);
      };

      //Toggle Users Attributes

      const toggleNewUser = async () => {        
        if (newUserShow) {
          setNewUserShow(false);
        } else {
          setNewUserShow(true);
          setUserStatusShow(false);
        }
      };

      const toggleUserStatus = async () => {        
        if (userStatusShow) {
          setUserStatusShow(false);
        } else {
          setUserStatusShow(true);
          setNewUserShow(false);
        }
      };

      // User Activation and Deactivation
      
       const SelectOption = () =>{
        
           return (       
                    <Modal  transparent={true}
                            visible={selectOptionVisible}
                            onRequestClose={() => setSelectOptionVisible(false)}>
                      <View  style={{ backgroundColor: 'rgba(19, 18, 19, 0.71)', flex:1}}>
                            <View style={styles.tab}>
                            <Text style={[styles.loginButtonLabel,{fontSize: 25,}]}>Select Option</Text>
                      <TouchableOpacity style={styles.button2} onPress={()=> viewUserLogs()} >
                             <MaterialCommunityIcons name='account' color='white' size={25}/>
                             <Text style={styles.titleText1}> View User Logs</Text>
                        </TouchableOpacity>   
                           <TouchableOpacity style={styles.button2} onPress={()=> deactivateUser()} >
                           <MaterialCommunityIcons name='account' color='white' size={25}/>
                             <Text style={styles.titleText1}> Deactivate User</Text>
                         </TouchableOpacity>                     
                          </View>
                        </View>
                    </Modal>        
            );
        }

        
        const activateSelectionOption = async (useruid,firstname,userlevel) => {        
          setSelectOptionVisible(true);
          setUserUid(useruid);
          setUserFirstname(firstname);
          setUserApprovedLevel(userlevel);
         
        };

         const viewUserLogs = async () => {
        
              setSelectOptionVisible(false);
             
               Alert.alert('Attention!','User Logs Currently Not Available.',
               [{text: 'Ok',},],{ cancelable: true });
            
            };

            const deactivateUser = async () => {
        
             setSelectOptionVisible(false);

             if (userApprovedLevel<1) {
                  Alert.alert('Attention!','User Account '+userFirstname+' is Currently Inactive.',
                    [{text: 'Ok',},],{ cancelable: true });
             } else {
              if(userApprovedLevel>=4){
                Alert.alert('Access Denied!','Cannot Deactivate The Owners Account.',
                  [{text: 'Ok',},],{ cancelable: true });
              }else{
               Alert.alert('Attention!','User Account '+userFirstname+' Will be Deactivated!! Press OK to Proceed',
               [{text: 'Ok',onPress: () => RemoveAccessLevel()},{text: 'Cancel',}],{ cancelable: true });
              }
             }
             
            };

            const RemoveAccessLevel = async () => {
        
             const db = firebase.firestore();
                        db.collection("userssmartkiosk")
                          .doc(userUid)
                         .set({
                               userlevel:0,                              
                              },{merge:true}); 
                 Alert.alert('Success!','User Account Deactivated.',
                   [{text: 'Ok',},],{ cancelable: true });

                   sendPushNotification();
            };
      
  //Main RFeturn
  
  return (
    <View style={styles.container}>
     <ImageBackground source={image} style={styles.image}>
     <View style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Hi, {currentUserName}</Text>
    </View>
    <View style={styles.cardn}> 
    <View style={styles.card}>  
          <TouchableOpacity style={[styles.button,{backgroundColor:'transparent'}]}
               onPress={()=>navigation.navigate('ViewProfile')}>
               <MaterialCommunityIcons name='account' color='white' size={16}/>
               <Text style={styles.titleText1}> View My Profile</Text>
          </TouchableOpacity>  
          </View>
     <View style={styles.card}>   
          <TouchableOpacity style={[styles.button,{backgroundColor:'transparent'}]}
               onPress={()=>ViewDocuments()}>
               <MaterialCommunityIcons name='account' color='white' size={16}/>
               <Text style={styles.titleText1}> View My Document</Text>
        </TouchableOpacity>   
    </View>
    </View>
    <View style={[styles.cardn,{flex:1,}]}> 
    {SelectOption()}
    {configUser? <View style={styles.card}>   
          <TouchableOpacity style={[styles.button,{backgroundColor:'transparent'}]} 
               onPress={()=>toggleNewUser()}>
               <MaterialCommunityIcons name='account' color='white' size={15}/>
               <Text style={styles.titleText1}> Create New User</Text>
          </TouchableOpacity>             
    </View>:<View></View>}
    {newUserShow?    
      <View style={[styles.card,{width:'80%'}]}>  
       <FormInput
              labelName='New User Email'              
              value={email}
              autoCapitalize='none'
              onChangeText={(useremail) => setEmail(useremail)}
         />
         <Text style={styles.titleText2}>Select User-Access Level </Text>
      <RadioButton.Group
        onValueChange={(value)=>setNewUserLevel(value)}
        value={newUserLevel}
      >
        <View style={{ flexDirection:'row', alignItems:'center'}}>
          <RadioButton value='1' color='blue' />
          <Text style={styles.titleText3}>Clerk</Text>
        </View>
        <View style={{ flexDirection:'row', alignItems:'center'}}>
          <RadioButton value='2' color='green' />
          <Text style={styles.titleText3}>Supervisor</Text>
        </View>
        <View style={{ flexDirection:'row', alignItems:'center'}}>
          <RadioButton value='3' color='red' />
          <Text style={styles.titleText3}>Administrator</Text>
        </View>
      </RadioButton.Group>
       <TouchableOpacity style={styles.button} 
                  onPress={()=> createUser()}>
                     <MaterialCommunityIcons name='account-plus' color='white' size={16}/>
                  <Text style={styles.loginButtonLabel}> Create User</Text>
                </TouchableOpacity>  
      </View>:<View ></View>}
      {configUser? <View style={styles.card}>   
          <TouchableOpacity style={[styles.button,{backgroundColor:'transparent'}]}
               onPress={()=>toggleUserStatus()}>
               <MaterialCommunityIcons name='account' color='white' size={16}/>
               <Text style={styles.titleText1}> View Users Status</Text>
          </TouchableOpacity>             
    </View>:<View></View>}
    {userStatusShow?
      <View style={[styles.card,{flex:1,width:'80%'}]}>
      <FlatList 
            style={styles.root}
            data={data}
            keyExtractor={item => item.useruid}
            renderItem={item => {      
              const Notification = item.item  
              let Approved = 'No'
              if(Notification.userlevel>0){
                  Approved = 'Yes'
              }                 
              return (          
                <View style={styles.cardp}> 
                 <TouchableOpacity  
                  onPress={()=>activateSelectionOption(Notification.useruid,Notification.firstname,Notification.userlevel)}>
                  <View style={styles.carda}>
                   <Text style={styles.titleText2}>USER NAME___: {Notification.firstname}</Text> 
                   <Text style={styles.titleText3}>ACCESS LEVEL_: {Notification.userlevel}</Text>              
                   <Text style={styles.titleText3}>ACTIVATED_____: {Approved}</Text>
                  
                   </View>    
           </TouchableOpacity>     
         </View>
          )
            }}      
          /> 
      </View>
      :<View ></View>}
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
  },
  container1: {
    backgroundColor: 'transparent',        
    flex: 1, 
    alignItems: 'center',
    paddingBottom: 15,
  },
  root: {
      backgroundColor: 'transparent',     
      shadowColor: '#f7f9fb',  
       flex: 1,     
    },
  image: {
    flex:1,
    resizeMode:'cover',
    justifyContent:'center',
  },
  loginButtonLabel: {
    fontSize: 18,
    color:'white',
  },
  titleText1: {
    fontSize: 22,
    marginBottom: 0,
    color:'white',
  },
  titleText2: {
    fontSize: 18,
    color:'white',
    marginBottom: 2,
  },
  titleText3: {
    fontSize: 16,
    color:'white',
    marginBottom: 2,
  },
  cardt: {    
    borderRadius: 5,
    backgroundColor: 'transparent',
    elevation: 75,
    padding: 5,
    marginTop: 0,
    width: '98%',
    alignItems: 'flex-end',
  },
  cardn: {    
    borderRadius: 10,
    backgroundColor: 'transparent',
    elevation: 0,
    padding: 0,
    marginTop: 0,
    width: '90%',
   alignItems: 'center',    
    
  },
  card: {
    backgroundColor: 'rgba(53, 4, 94, 0.63)', 
    borderRadius: 10,
    elevation:0,    
    marginTop: 5,
    width: '100%',
    alignItems: 'center',       
    padding: 5,    
  },
  button: {
    backgroundColor:'rgba(0, 149, 248, 0.78)', 
    borderRadius: 25,
    padding: 8,
    marginTop: 2,    
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 5,
  },
  button2: {
    backgroundColor:'rgba(166, 19, 224, 0.8)',
    borderRadius: 5,
    padding: 5,
    marginTop: 10,    
    alignItems: 'center',
    flexDirection: 'column',
    marginLeft: 5,
  },
  carda: {    
    borderRadius: 5,
    backgroundColor: 'transparent', 
    shadowColor: '#5b3a70',
    shadowRadius: 5,
    elevation: 0,
    padding: 2,
    marginTop: 5,
    marginLeft: 2,
    marginRight: 2,
    width: '100%',
    alignItems: 'flex-start',  
    flexDirection: 'column', 
  },
  cardp: {    
  borderRadius: 4,
  backgroundColor: 'rgba(53, 4, 94, 0.63)', 
  shadowColor: '#5b3a70',
  shadowRadius: 5,
  elevation: 0,
  padding: 0,
  marginTop: 2,
  marginLeft: 1,
  width: '99%',
  alignItems: 'center',
},
tab:{ 
  backgroundColor: 'transparent', 
  padding: 10,
  borderRadius: 5,
  margin: 5, 
  marginTop: 280,       
  alignItems: 'center',
  flexDirection: 'column',
},
});

/*
    //Download Documents

    async function downloadDocument() {
      const callback = downloadProgress => {
        const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
        this.setState({
          downloadProgress: progress,
        });
      };
      
      const downloadResumable = FileSystem.createDownloadResumable(
        documentUrl,
        FileSystem.documentDirectory + 'document.pdf',
        {},
        callback
      );
      
      try {
        const { uri } = await downloadResumable.downloadAsync();
        console.log('Finished downloading to ', uri);
      } catch (e) {
        console.error(e);
      }
      
      try {
        await downloadResumable.pauseAsync();
        console.log('Paused download operation, saving for future retrieval');
        AsyncStorage.setItem('pausedDownload', JSON.stringify(downloadResumable.savable()));
      } catch (e) {
        console.error(e);
      }
      
      try {
        const { uri } = await downloadResumable.resumeAsync();
        console.log('Finished downloading to ', uri);
      } catch (e) {
        console.error(e);
      }
     
      //To resume a download across app restarts, assuming the DownloadResumable.savable() object was stored:
      const downloadSnapshotJson = await AsyncStorage.getItem('pausedDownload');
      const downloadSnapshot = JSON.parse(downloadSnapshotJson);
      const downloadResumable = new FileSystem.DownloadResumable(
        downloadSnapshot.url,
        downloadSnapshot.fileUri,
        downloadSnapshot.options,
        callback,
        downloadSnapshot.resumeData
      );
      
      try {
        const { uri } = await downloadResumable.resumeAsync();
        console.log('Finished downloading to ', uri);
      } catch (e) {
        console.error(e);
      }
    
     navigation.navigate('ViewDocumentPdf')
    }
    */