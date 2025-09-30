import React, { useContext, useState,useEffect  } from 'react';
import { StyleSheet, View,Alert,Modal,ImageBackground,Image, TouchableOpacity,Text } from 'react-native';
import { IconButton, Title } from 'react-native-paper';
import { Asset } from 'expo-asset';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
import { AuthContext } from '../context/authProvider';
import { getAuth,signOut} from 'firebase/auth';
import Loading from '../components/loading.js';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';

import Swipeable from 'react-native-gesture-handler/Swipeable';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated'
import { Button, Menu, Provider } from 'react-native-paper';
import Routes from '../context/routes.js';
import LoginScreen from './loginScreen.js';
export default function WelcomeScreen({ navigation }) {

  const { logout } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const { user,setUser } = useContext(AuthContext);
  const [designation, setDesignation] = useState(null)
  const [userLevel,setUserLevel] = useState(0);
  const [approved, setApproved] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [selectModeVisible, setSelectModeVisible] = useState(false); 
  const isFocused = useIsFocused();
  
  const image = require('../assets/background6.jpg');
  const imagelogo = require('../assets/ssgsmartshop.png');
  const imagemerchant = require('../assets/smartshopmerchant.png');
  const imageclient = require('../assets/smartshopclient.png');
  const [text, setText] = useState('Welcome, to Smart Shop Global!');  
  const [sound, setSound] = useState();
  const [appOpen, setAppOpen] = useState(true);
  let currentUser = null;
  let currentUserUID = null;
  
  firebase.initializeApp(keys.firebaseConfig);
    
  if(auth.currentUser){
  currentUserUID = auth.currentUser.uid;
  currentUser = auth.currentUser.displayName; 
  }
  useEffect(() => {
   async function getUserInfo(){     
    if(currentUserUID){
      try {

      firebase.initializeApp(keys.firebaseConfig);

      let doc = await firebase
      .firestore()
      .collection('userssmartkiosk')
      .doc(currentUserUID)
      .get();

      if (!doc.exists){

        Alert.alert('Alert','User Not Registered!',[{text: 'Ok',onPress: () => 
          navigation.navigate('StartStack'),},],{ cancelable: false });
      } else {
        let dataObj = doc.data();
        setDesignation(dataObj.designation);
        setUserLevel(dataObj.userlevel);
        setApproved(dataObj.approved);
        setCompanyName(dataObj.companyname);
        console.log('welcome info',dataObj.designation)
        
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingfalse();
      unLoading();
    }
  }
    }
    getUserInfo();
  },[designation,isFocused,user]);
  
  async function setLoadingfalse() {
   if (user){
    if(designation!=null){
      setLoading(false);
      //TextSpeech();
      SoundPlayer();
    }
    else{
      getUserInfo();
    }
  }
  }

  async function unLoading() {
    if (!user){    
       setLoading(false);   
   }
  }
  async function TextSpeech() { 
  
      Speech.speak(text,{
        pitch: 1.4,
        rate: 0.8,
        onStart: () => console.log('🔊 Speaking...'),
        onDone: () => console.log('✅ Done speaking.'),
        onError: (e) => console.error('❌ Speech error:', e),
      });
  }
  async function SoundPlayer() {  
   
      const { sound } = await Audio.Sound.createAsync(require('../assets/openapp.wav'));
      setSound(sound);      
      await sound.playAsync();  
      Vibration.vibrate([500, 100, 300, 100, 200, 150, 300, 100]);    
         
  }
  async function SoundPlayerClose() {  
   
    const { sound } = await Audio.Sound.createAsync(require('../assets/closeapp.wav'));
    setSound(sound);      
    await sound.playAsync();  
    Vibration.vibrate([500, 100, 300, 100, 200, 150, 300]);    
       
}
  // Cleanup sound on unmount
    useEffect(() => {
      return sound
        ? () => {
            sound.unloadAsync(); // Unload the sound to free resources
          }
        : undefined;
    }, [sound]);
  async function InitiateStartStack() {

   console.log('useruid',currentUserUID)

   if(designation!= null){
       
       // updateUserId();
        //getUserInfo1();

        if(designation=='Business'){
          console.log('designationone', designation)
         if (userLevel<1) {
            Alert.alert('Access Denied. Contact your System Administrator!')
         } else {
            if (userLevel>2){
            //How Do you wish to proceed
           setSelectModeVisible(true);
          }else{
             navigation.navigate('BusinessStartStack');
          }
         }         
        }
        if(designation=='Client'){
          console.log('designationtwo', designation) 
          navigation.navigate('ClientStartStack');        
        }
        if(designation==''){
          console.log('designationthree', designation)
          navigation.navigate('StartStack');
        }
      }    
  
}

async function updateUserId() {
  console.log('idc',user.id,'ida',auth.currentUser.id)
   
  const db =  firebase.firestore();
         db.collection("userssmartkiosk")
           .doc(currentUserUID)
          .set({
               userid:user.id,
               },{merge:true}); 

}

async function logoutfirebase() {

  setAppOpen(false);
  SoundPlayerClose();
  const auth = getAuth();
  console.log(auth);
  logout();
  
  currentUserUID = null;
  signOut(auth).then(() => {
    
    Alert.alert('Alert','User Logged Out!',[{text: 'Ok',onPress: () => 
      navigation.navigate('Login'),},],{ cancelable: false });    
console.log('logout currentuseruid',currentUserUID)
//console.log('logout user', user)
//return <LoginScreen />;
  }).catch((error) => {
    console.log(error);
  })
  
  
}

//if (loading) {
//  return <Loading />;
//}

// Business SuperUser Select

 const SelectMode = () =>{
  
     return (       
              <Modal  transparent={true}
                      visible={selectModeVisible}
                      onRequestClose={() => setSelectModeVisible(false)}>
                <View  style={{ backgroundColor: 'rgba(19, 18, 19, 0.71)', flex:1}}>
                      <View style={styles.tab}>
                      <Text style={[styles.loginButtonLabel,{fontSize: 25,}]}>Choose Mode</Text>
                    <TouchableOpacity style={styles.button} onPress={()=> businessMode()} >
                    {imagemerchant && (<Image source={imagemerchant} style={{width: 70, height: 70, borderRadius:10, }} />)}
                    </TouchableOpacity>   
                     <TouchableOpacity style={styles.button} onPress={()=> clientMode()} >
                     {imageclient && (<Image source={imageclient} style={{width: 70, height: 70, }} />)}
                  </TouchableOpacity>                     
                    </View>
                  </View>
              </Modal>        
      );
  }

   const businessMode = async () => {

      setSelectModeVisible(false);
      if(approved){
        navigation.navigate('BusinessStack');
      }else{
       Alert.alert('Attention!','The Registration of '+companyName+' has not yet been Approved.',
       [{text: 'Ok',},],{ cancelable: true });
      }
    };

    const clientMode = async () => {

      setSelectModeVisible(false);
      navigation.navigate('ClientStack');
    
    };

    // Loading??

    if (loading) {
return <Loading />;
}

// Main Return

return (  
    <View style={styles.container}>
    <ImageBackground source={image} style={styles.image}>
    <View style={styles.container1}>  
    <View style={styles.cardn}> 
    {SelectMode()}   
    <TouchableOpacity>
    {imagelogo && (<Image source={imagelogo} style={{width: 100, height: 100, borderRadius: 30, }} />)}
    </TouchableOpacity> 
      <Title style={styles.titleText}>Welcome,  {currentUser}</Title>
       <FormButton
        title='Proceed'
        icon= 'hand-pointing-right'
        modeValue='outlined'       
        labelStyle={styles.loginButtonLabel}
        onPress={InitiateStartStack}
      />  
       <FormButton
        title='Logout'
        icon= 'logout'
        modeValue='outlined'       
        labelStyle={styles.loginButtonLabel}
        onPress={logoutfirebase}
      />
      </View>   
    </View> 
    </ImageBackground>
    <StatusBar translucent={true} backgroundColor='transparent' style='light'/> 
    </View>   
  );
}

/*
  <View style={{display:'flex'}}>
      <View style={styles.cardn}>
      <GestureDetector gesture={longPress}>  
      
 <Animated.View style={[styles.cardn, animatedStyles]}>
 <Text style={styles.name}>Press MePress MePress MePress Me</Text>
 </Animated.View>  
 
   </GestureDetector>       
      </View>
      </View>
*/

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
    color:'white'
  },
  loginButtonLabel: {
    fontSize: 20,
    color:'white'
  },
  loginButtonLabel2: {
    fontSize: 12,
    color:'white'
  },
  name: {
    fontSize: 18,
    color:'#5b3a70',
    marginBottom: 2,  
  },
  card: {    
    borderRadius: 5,
    backgroundColor: '#ffffff',
    elevation: 5,
    padding: 10,
    marginTop: 5,
    marginLeft: 2,
    marginRight: 2,
    width: '98%',
    alignItems: 'flex-start',
    flexDirection: 'row', 
  },
  container2: {
    padding: 0,
   //flexDirection: 'column',
   //justifyContent: 'flex-end',
    height: 40,
    position: 'absolute',
    top: 230,
    right: 10,
  },
  cardn: {    
    borderRadius: 5,
    backgroundColor: 'rgba(166, 19, 224, 0.6)',
    elevation: 0,
    padding: 10,
    marginTop: 5,
    width: '70%',
    alignItems: 'center',      
  },
  button: {
    backgroundColor:'rgba(166, 19, 224, 0.8)',
    borderRadius: 5,
    padding: 5,
    marginTop: 10,    
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 5,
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
const pressed = useSharedValue(false)

  const longPress = Gesture.LongPress()
    .minDuration(700)
    .onBegin(() => {
      pressed.value = true
    })
    .onFinalize(() => {
      pressed.value = false
    })
    .runOnJS(true)

    console.log(pressed.value)

    const animatedStyles = useAnimatedStyle(() => ({
      backgroundColor: pressed.value ? '#00b74b' : '#ff574b',
      transform: [{ scale: withTiming(pressed.value ? 0.9 : 1) }],
    }))

state = { isVisible:true}

toggleVisibility =()=> {
  this.setState ({
      isVisible: !this.state.isVisible,
  });
};
const MenuExample = () => {
  const [visible, setVisible] = useState(false);

  const closeMenu = () => setVisible(false);
  const openMenu = (v) => setVisible(true);
  return (
    <Provider>
      <View style={styles.container1}>
        <Menu
          visible={visible}
          onDismiss={closeMenu}
          anchor={
            <Button onPress={openMenu} mode="outlined">
              Show menu
            </Button>
          }>
          <Menu.Item
            onPress={() => {
              Alert.alert('Action : ', 'Print');
            }}
            title="Print"
          />
          <Menu.Item
            onPress={() => {
              Alert.alert('Action : ', 'Forward');
            }}
            title="Forward"
          />
          <Menu.Item
            onPress={() => {
              Alert.alert('Action : ', 'Backward');
            }}
            title="Backward"
          />
          <Menu.Item
            onPress={() => {
              Alert.alert('Action :', 'Save');
            }}
            title="Save"
          />
        </Menu>
      </View>
    </Provider>
  );
};
*/