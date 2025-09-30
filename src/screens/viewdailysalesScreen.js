import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';
import { Divider, List, Title, Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';

//import { faCamera } from '@fortawesome/free-solid-svg-icons';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
export default function ViewDailySales ({ navigation }) {
  
  const image = require('../assets/background1.jpg');
  firebase.initializeApp(keys.firebaseConfig);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  const [data, setData] = useState ([]);
  const [companyName, setCompanyName] = useState ('');
  const [dailySalesBuyTotal,setDailySalesBuyTotal] = useState(0);
  const [dailySalesSellTotal,setDailySalesSellTotal] = useState(0);
  const isFocused = useIsFocused();

  const [filteredData, setFilteredData] = useState([]);
  const onChangeSearch = query => setSearchQuery(query);
  const [searchQuery, setSearchQuery] = useState('');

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

    async function getBusinessName(){
    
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
                 setCompanyName(dataObj.companyname);   
                 console.log('company name',companyName) 
                                
               }
                 
               let doc2 = await firebase
               .firestore()
               .collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
               .doc('salestotal')
               .get();
         
               if (!doc2.exists){
                 Alert.alert('No Daily Sales data found!')
               } else {
                 let dataObj = doc2.data();
                 setDailySalesBuyTotal(dataObj.dailysalesbuytotal); 
                 setDailySalesSellTotal(dataObj.dailysalesselltotal);    
                                
               }
            }
        getBusinessName();
    async function getDailySales(){
      
      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
      .where('salesstock','!=',0)
      .onSnapshot(querySnapshot => {
        const users = [];
  
        querySnapshot.forEach(documentSnapshot => {
          users.push({
            ...documentSnapshot.data(),
            key: documentSnapshot.id,
          });
        });
  
        setData(users);
        setFilteredData(users);
      });
    }
    getDailySales();
  },[isFocused]);

  useEffect(() => {
    const searchFilterFunction = (text) => {
        if(text){  
          
          console.log('text',text) 
            const newData = data.filter(item => {        
              
              if(item.description){ 
               const itemData = item.description ? item.description.toUpperCase() : ''.toUpperCase();
                const textData = text.toUpperCase();
                console.log('item first name',item.description)
                return itemData.indexOf(textData) > -1;
              }
            })
            setFilteredData(newData);
            //console.log('filtered data',filteredData)        
        } else {
            setFilteredData(data);
           // console.log('no data',filteredData)
        }
    }
    
    searchFilterFunction(searchQuery)
    },[searchQuery]);

    
  return (
    <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}>
      <View style={styles.container1}> 
      <View style={styles.cardt}>
      <Text style={styles.titleText1}>Daily Sales List</Text>
      <Searchbar
        placeholder='Search for a Product'
        onChangeText={onChangeSearch}
        value={searchQuery}
      />
      <Text style={styles.titleText2}>Total Daily Sales_: {dailySalesSellTotal}</Text>
         
    </View>        
    <FlatList 
      style={styles.root}
      data={filteredData}
      keyExtractor={item => item.productid}
      renderItem={item => {   

        const Notification = item.item
             
        return (          
          <View style={styles.cardp}> 
           <TouchableOpacity  style={{ flexDirection: 'row'}}>
          <View style={styles.card}> 
          <Image source={{uri: Notification.imageurl}} style={{resizeMode:'cover',width: 60, height: 100, borderRadius: 5,}} />              
           </View>  
            <View style={styles.carda}>
              <Text style={styles.namet}>PRODUCT ID______: {Notification.productid}</Text> 
              <Text style={styles.name}>DESCRIPTION_____: {Notification.description}</Text>               
              <Text style={styles.name}>DAILY SALES KSH_: {Notification.salessellprice}</Text>
              <Text style={styles.name}>STOCK SALES_____: {Notification.salesstock}</Text> 
         </View>    
     </TouchableOpacity>     
   </View>
    )
      }}      
    /> 
    </View>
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
    container1: {
      backgroundColor: 'rgba(0, 165, 0, 0.19)',   
     flex: 1,   
     alignItems: 'center',  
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
      fontWeight:'400',
      color:'white'
    },
    namet: {
      fontSize: 16,
      fontWeight:'bold',
      marginBottom: 2,
      fontWeight:'400',
      padding: 5,  
      color:'white',
       
    },
    name: {
      fontSize: 16,
      marginBottom: 2, 
      fontWeight:'300',
      padding: 5, 
      color:'white',
    },
    titleText1: {
      fontSize: 22,
      marginBottom: 7,
      color:'white',
      fontWeight:'200',
    },
    titleText2: {
      fontSize: 18,
      margin: 2,
      color:'white',
      fontWeight:'200',
    },
    cardt: {    
      borderRadius: 2,
      backgroundColor: 'rgba(0, 149, 248, 0.47)', 
      shadowColor: '#5b3a70',
      elevation: 0,
      padding: 2,
      marginTop: 1,
      width: '99%',
      alignItems: 'center',
    },
    card: {
      backgroundColor: 'transparent',
      borderRadius: 5,
      elevation:0,    
      marginTop: 5,
      width: '20%',
      alignItems: 'center',       
      padding: 5,
          
    },
    carda: {    
      borderRadius: 5,
      backgroundColor: 'transparent',
      shadowColor: '#5b3a70',
      elevation: 0,
      padding: 2,
      marginTop: 5,
      marginLeft: 2,
      marginRight: 2,
      width: '80%',
      alignItems: 'flex-start',  
      flexDirection: 'column', 
    },
    cardp: {    
    borderRadius: 4,
    backgroundColor: 'rgba(0, 149, 248, 0.48)', 
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 0,
    marginTop: 1,    
    marginLeft: 1,
    width: '99%',
    alignItems: 'center',
  }, 
  });