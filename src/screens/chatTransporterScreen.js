import { useIsFocused } from '@react-navigation/native';
import React, { useContext,useEffect, useState } from 'react';
import { FlatList, StyleSheet, View, Alert, Text,ImageBackground, TouchableOpacity } from 'react-native';
import { Divider, List, Title } from 'react-native-paper';
//import { chatkitty } from '../chatkitty';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';

import Loading from '../components/loading';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
import { AuthContext } from '../context/authProvider';
export default function ChatTransporter({ navigation }) {

  const image = require('../assets/background12.jpg');
  
  firebase.initializeApp(keys.firebaseConfig);
  const { user } = useContext(AuthContext);
  let currentuserid = user.id;

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  
  const [data, setData] = useState ([]);
  //const [message, setMessage]=useState(1);
  useEffect(() => {
    async function getUserInfo(){
      
      try{

      let doc = firebase
      .firestore()
      .collection('users/'+currentUserUID+'/clientschatlist')
      .onSnapshot(querySnapshot => {
        const users = [];
  
        querySnapshot.forEach(documentSnapshot => {
          users.push({
            ...documentSnapshot.data(),
            key: documentSnapshot.id,
          });
        });
  
        setData(users);
      });
      } catch (error) {
         // console.error(error);
         Alert.alert('Login Error',error.message.toString(),[{text: 'Ok'},],{ cancelable: false });  
      }
    }
    getUserInfo();
  },[]);

 async function sendMessage(userid, companynames, useruid) {

  console.log('currentid', currentuserid,'clientid',userid)

  await chatkitty
  
      .createChannel({

        type: 'DIRECT',
        members: [{ id: currentuserid },{ id:userid }]
      })
          .then((result) => {
           
              navigation.navigate('Chat', { channel: result.channel, name:companynames, userid:currentuserid, useruid:useruid, duserid:userid});
      });
  
 }

 async function ChatTransporter() {
  await chatkitty.retrieveChannel(232416).then(async (result) => {
 
    console.log(result)

    if(result.succeeded){
    const channel=(result.channel);

   const results = await chatkitty.joinChannel({ channel: channel });
  
          console.log(channel)
        navigation.navigate('Chat', { channel: result.channel, name:'Transporters' });
      }
    
    if(result.failed){
      console.log(result.error)
    }
})
}

async function ChatCustomercare() {
  await chatkitty.retrieveChannel(232415).then(async (result) => {
 
    console.log(result)

    if(result.succeeded){
    const channel=(result.channel);

   const results = await chatkitty.joinChannel({ channel: channel });
  
          console.log(channel)
        navigation.navigate('Chat', { channel: result.channel, name:'Customer Care' });
      }
    
    if(result.failed){
      console.log(result.error)
    }
})
}

 return (
  <View  style={styles.root}>   
     <ImageBackground source={image} style={styles.image}>
    <View style={styles.cardt}>
    <Text style={styles.titleText1}>Public Channels</Text>
  </View>     
  <View style={styles.cardn}> 
        <TouchableOpacity style={{ flexDirection: 'row'}} onPress={ChatTransporter} >
        <View style={styles.card}>  
        <TouchableOpacity onPress={ChatTransporter}>
       
        <MaterialCommunityIcons name='message-text-outline' color='#800080' size={20}/>
        </TouchableOpacity>
        </View>                         
        <View style={styles.carda}> 
           <Text style={styles.namet}>Transporters</Text> 
            <Text style={styles.name}>Channel</Text>                  
            </View>                         
   </TouchableOpacity>      
 </View> 
 <View style={styles.cardn}> 
        <TouchableOpacity style={{ flexDirection: 'row'}} onPress={ChatCustomercare} >
        <View style={styles.card}>  
        <TouchableOpacity onPress={ChatCustomercare}>
        
        <MaterialCommunityIcons name='message-text-outline' color='#800080' size={20}/>
        </TouchableOpacity>
        </View>                         
        <View style={styles.carda}> 
           <Text style={styles.namet}>Customer Care</Text> 
            <Text style={styles.name}>Channel</Text>                  
            </View>                         
   </TouchableOpacity>      
 </View> 
 <View style={styles.cardt}>
    <Text style={styles.titleText2}>Private Chats</Text>
  </View>  
  <FlatList 
    style={styles.root}
    data={data}
    renderItem={ item => {   

      const Notification = item.item

      /*let doc = await firebase
      .firestore()
      .collection('users/'+currentUserUID+'/sentmessage')
      .doc(Notification.userid.toString())
      .get();
        
      if (!doc.exists){
        message=0
      } else {
        let dataObj = doc.data();
        message = (dataObj.message);        
      }*/
     //console.log('render',message)
      return (          
        <View style={styles.cardn}> 
        <TouchableOpacity style={{ flexDirection: 'row'}} onPress={()=>sendMessage(Notification.userid,Notification.companyname,Notification.useruid)}>
        <View style={styles.card}>  
        <TouchableOpacity onPress={()=>sendMessage(Notification.userid,Notification.companyname,Notification.useruid)}>
        <MaterialCommunityIcons name='message-text-outline' color='white' size={20}/>
        </TouchableOpacity>
        </View>                         
        <View style={styles.carda}> 
           <Text style={styles.namet}>{Notification.firstname}, {Notification.othernames}</Text> 
               <Text style={styles.name}>{Notification.companyname}</Text>
                             
            </View>                         
   </TouchableOpacity>      
 </View>
  )
    }}      
  /> 
  </ImageBackground>   
  <StatusBar translucent={true} backgroundColor='transparent' style='light' /> 
  </View>    
)
}

  const styles = StyleSheet.create({
   root: {
     backgroundColor: 'transparent',
    marginBottom: 0,
    marginRight: 0,
    borderRadius: 0,
    shadowColor: '#f7f9fb',
    elevation: 0,
    padding:0,
     flex: 1, 
          
    },
    image: {
      flex:1,
      resizeMode:'cover',
      justifyContent:'center',
      
    },
    title: {
      fontSize: 24,
      marginBottom: 10
    },
    listTitle: {
      fontSize: 22
    },
  sms: {
    fontSize: 12,
    fontWeight:'300',
    color:'purple'
  },
  namet: {
    fontSize: 18,
    fontWeight:'bold',
    color:'#5b3a70',
    marginBottom: 2,
    fontWeight:'400'   
  },
  name: {
    fontSize: 18,
    color:'#5b3a70',
    marginBottom: 2, 
    fontWeight:'300' 
  },
  titleText1: {
    fontSize: 22,
    marginBottom: 7,
    color:'purple',
  },
  titleText2: {
    fontSize: 22,
    marginBottom: 7,
    color:'white',
  },
  titleTextm: {
    fontSize: 12,
    marginBottom: 1,
    color:'#808000',
  },
   cardt: {    
    borderRadius: 2,
    backgroundColor: 'transparent',
    shadowColor: '#5b3a70',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 1,
    padding: 2,
    marginTop: 2,
    width: '100%',
    alignItems: 'center',
  },
  cardn: {    
    borderRadius: 2,
    backgroundColor: 'transparent',
    shadowColor: 'white',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 0,
    paddingRight: 10,
    marginTop: 2,
    width: '100%',
    //alignItems: 'center',
    flexDirection: 'row', 
    //flex:1
  },
  card: {
    backgroundColor: 'transparent',
    borderRadius: 25,
    elevation:0,    
    marginTop: 2,
    width: '15%',
    alignItems: 'center',       
    padding: 5,
    paddingTop: 15,
        
  },
  carda: {    
    borderRadius: 50,
    backgroundColor: 'white',
    shadowColor: '#5b3a70',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 0,
    paddingTop: 2,
    marginTop: 2,
    marginLeft: 2,
    marginRight: 2,
    width: '85%',
    alignItems: 'center',
    //flexDirection: 'column', 
  },
  });