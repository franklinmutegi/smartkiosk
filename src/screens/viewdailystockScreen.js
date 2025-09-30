import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState,useRef } from 'react';
import { FlatList, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';
import { Divider, List, Title, Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import Loading from '../components/loading.js';
export default function ViewDailyStock ({ navigation }) {
  
  const image = require('../assets/background1.jpg');
  const [loading, setLoading] = useState(true);

  firebase.initializeApp(keys.firebaseConfig);
  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;

  const [data, setData] = useState ([]);
  const [companyName, setCompanyName] = useState (null);
  const [firstName, setFirstName] = useState ('');  
  const [userLevel,setUserLevel] = useState(0);
  const [dailyStockBuyTotal,setDailyStockBuyTotal] = useState(null);
  const [dailyStockSellTotal,setDailyStockSellTotal] = useState(null);
  const isFocused = useIsFocused();

  const [filteredData, setFilteredData] = useState([]);
  const onChangeSearch = query => setSearchQuery(query);
  const [searchQuery, setSearchQuery] = useState('');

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

    async function getBusinessName(){
    
         firebase.initializeApp(keys.firebaseConfig);
         
               let doc = await firebase
               .firestore()
               .collection('userssmartkiosk')
               .doc(currentUserUID)
               .get();
         
               if (!doc.exists){
                 Alert.alert('No user data found!')
                // setLoading(false);
               } else {
                 let dataObj = doc.data();
                 setCompanyName(dataObj.companyname);  
                 setExpoPushToken(dataObj.expopushtoken);
                 setFirstName(dataObj.firstname); 
                 setUserLevel(dataObj.userlevel);
                 console.log('company name',companyName, firstName, expoPushToken) 
                                
               }

            if(companyName){

               let doc2 = await firebase
               .firestore()
               .collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
               .doc('dailystocktotal')
               .get();
         
               if (!doc2.exists){                
                  Alert.alert('No Data found! Initiate Start of Day')                 
               } else {
                 let dataObj = doc2.data();
                 setDailyStockBuyTotal(dataObj.dailystockbuytotal); 
                 setDailyStockSellTotal(dataObj.dailystockselltotal);    
                                
               }
               console.log('dailystocktotal',yearmonth,today,dataObj.dailystockbuytotal,dailyStockSellTotal);
        }

               let doc3 = await firebase
               .firestore()
               .collection('system')
               .doc('serverconfig')
               .get();
         
               if (!doc3.exists){
                 Alert.alert('Server Ngrok Url Connection Missing!')
                 //setLoading(false);
               } else {
                 let dataObj = doc3.data();
                 setServerUrl(dataObj.paymenturl); 
                 console.log('Server Url',dataObj.paymenturl)                                
               }
        }
        getBusinessName();
        async function getUserList() {
          try {
            if (!companyName) return;
        
            const querySnapshot = await firebase
              .firestore()
              .collection('userssmartkiosk')
              .where('companyname', '==', companyName)
              .get();
        
            const tokens = [];
        
            for (const documentSnapshot of querySnapshot.docs) {
              const data = documentSnapshot.data();
        
              if (data.expopushtoken) {
                tokens.push(data.expopushtoken);
                await setPushToken(data.expopushtoken); // still keeping await if needed
              }
            }
        
            setPushTokens(tokens);
            console.log('Tokens so far:', tokens);
        
          } catch (error) {
            console.error('Error fetching user tokens:', error);
            Alert.alert('Error', 'Failed to fetch user tokens.');
          }
        }
        
     getUserList();        
   
    async function getDailyStock(){
      
      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
      .where('productid','!=',null)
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
        setLoading(false)
      });
    }
    getDailyStock();
  },[companyName,serverUrl]);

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
          console.log('setpush token response',response);
        });
        //setLoading(false);
         return () => {
              notificationListener.current &&
                Notifications.removeNotificationSubscription(notificationListener.current);
              responseListener.current &&
                Notifications.removeNotificationSubscription(responseListener.current);
            };
            
  }

  // Load Data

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

    // Send Notification for Start of Day!

    async function sendPushNotification() {
      const message = {
        title: 'Start of Day',
        body:'Initiated By '+firstName+' At '+currenttime,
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

    // Initiate Start of Day
    async function newDayAlert() {
      if (userLevel>2) { 
          Alert.alert('Alert','Daily-Stock and Daily-Sales will be RESET!',[{text: 'Ok',  
          onPress:() => initiateNewDay(),},{text: 'Cancel',},],{ cancelable: true });
      } else {
           Alert.alert('User Not Authorized to Initiate Start of Day. Contact your Manager')
       }
      }
    async function initiateNewDay() {
      
      sendPushNotification();
      resetProductTotals();
      
      let productid = 0, description = '', buyingprice = 0, sellingprice = 0, imageurl = '';

      let doc = firebase
        .firestore()
        .collection('systemsmartkiosk/' + companyName + '/pricelist')
        .where('productid', '!=', null)
        .onSnapshot(querySnapshot => {

          querySnapshot.forEach(async documentSnapshot => {

            productid = (documentSnapshot.data().productid);
            description = (documentSnapshot.data().description);
            buyingprice = (documentSnapshot.data().buyingprice);
            sellingprice = (documentSnapshot.data().sellingprice);
            imageurl = (documentSnapshot.data().imageurl);
            resetProduct(productid, description, buyingprice, sellingprice, imageurl);

          });
        });  

        resetCurrentStock();     
      }

      async function resetProduct(productid,description,buyingprice,sellingprice,imageurl) {
        
        const db = firebase.firestore();
        const db2 = firebase.firestore();
        const db3 = firebase.firestore();
               
       db.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
                 .doc(productid)
                 .set({
                       productid: productid,
                       description:description,
                       buyingprice:buyingprice,
                       sellingprice:sellingprice,
                       imageurl:imageurl,
                       dailystock:0,
                       dailybuyprice:0,
                       dailysellprice:0,
                       currentdate:currentdate,
                       currenttime:currenttime, 

                  },{merge:true});
                 
             db2.collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
                  .doc(productid)
                  .set({
                        productid: productid,
                        description:description,
                        buyingprice:buyingprice,
                        sellingprice:sellingprice,
                        imageurl:imageurl,
                        salesstock:0,
                        salesbuyprice:0,
                        salessellprice:0,
                        currentdate:currentdate,
                        currenttime:currenttime, 
                   },{merge:true});

    
                   db3.collection('systemsmartkiosk/'+companyName+'/dailysalesonline/'+yearmonth+'/'+today)
                   .doc(productid)
                   .set({
                         productid: productid,
                         description:description,
                         buyingprice:buyingprice,
                         sellingprice:sellingprice,
                         imageurl:imageurl,
                         salesstock:0,
                         salesbuyprice:0,
                         salessellprice:0,
                         currentdate:currentdate,
                         currenttime:currenttime, 
                    },{merge:true});
      }

      async function resetProductTotals() {
        
        const db = firebase.firestore();
        const db2 = firebase.firestore();
        const db3 = firebase.firestore();
               
        db.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
                 .doc("dailystocktotal")
                 .set({
                       dailystockbuytotal:0,
                       dailystockselltotal:0,
                       currentdate:currentdate,
                       currenttime:currenttime, 
                  },{merge:true});
                 
           db2.collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
                  .doc('salestotal')
                  .set({
                        dailysalesbuytotal:0,
                        dailysalesselltotal:0,
                        currentdate:currentdate,
                        currenttime:currenttime, 
                   },{merge:true});
    
                   db2.collection('systemsmartkiosk/'+companyName+'/dailysalesonline/'+yearmonth+'/'+today)
                  .doc('salestotal')
                  .set({
                        dailysalesbuytotal:0,
                        dailysalesselltotal:0,
                        currentdate:currentdate,
                        currenttime:currenttime, 
                   },{merge:true});

       Alert.alert('Success','New Day Initiated!',[{text: 'Ok',},],{ cancelable: false });
        
            
      }

      async function resetCurrentStock() {
        let productid = 0, currentstock = 0;

        let doc = firebase
          .firestore()
          .collection('systemsmartkiosk/' + companyName + '/stocklist')
          .where('productid', '!=', null)
          .onSnapshot(querySnapshot => {
  
            querySnapshot.forEach(async documentSnapshot => {
  
              productid = (documentSnapshot.data().productid);
              currentstock = (documentSnapshot.data().currentstock);;
              resetStock(productid, currentstock);
  
            });
          }); 
        //  Alert.alert('Success','New Day Initiated!',[{text: 'Ok',},],{ cancelable: false });
          
      }

      async function resetStock(productid, currentstock) {
        
        const db = firebase.firestore();
               
        db.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
                 .doc(productid)
                 .set({
                       productid:productid,
                       currentstock:currentstock,
                  },{merge:true});

        //  Alert.alert('Success','New Day Initiated!',[{text: 'Ok',},],{ cancelable: false });
          
      }

      if (loading) {
        return <Loading />;
       }

  return (
    <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}>
      <View style={styles.container1}>   
      <View style={styles.cardt}>
      <Text style={styles.titleText1}>Daily Stock List</Text>
      <Searchbar
        placeholder='Search for a Product'
        onChangeText={onChangeSearch}
        value={searchQuery}
      />
      <Text style={styles.titleText2}>Total Daily Purchase_: {dailyStockSellTotal}</Text>
    </View>        
    <FlatList 
      style={styles.root}
      data={filteredData}
      keyExtractor={item => item.productid}
      renderItem={item => {   

        const Notification = item.item
             
        return (          
          <View style={styles.cardp}> 
           <TouchableOpacity  style={{ flexDirection: 'row'}}
            onPress={()=>navigation.navigate('UpdateDailyStock',{itemid:Notification.productid,companyname:companyName})}>
          <View style={styles.card}> 
          <Image source={{uri: Notification.imageurl}} style={{resizeMode:'cover',width: 60, height: 100, borderRadius: 5,}} />              
           </View>  
            <View style={styles.carda}>
              <Text style={styles.namet}>PRODUCT ID______: {Notification.productid}</Text> 
              <Text style={styles.name}>DESCRIPTION______: {Notification.description}</Text>              
              <Text style={styles.name}>TOTAL STOCK_____: {Notification.currentstock}</Text> 
              <Text style={styles.name}>TODAYS STOCK____: {Notification.dailystock}</Text> 
              <Text style={styles.name}>PURCHASE PRICE_: {Notification.dailybuyprice}</Text> 
          </View>    
     </TouchableOpacity>     
   </View>
    )
      }}      
    /> 
      <TouchableOpacity style={styles.floating} onPress={newDayAlert}>
                    <MaterialCommunityIcons name='creation' color='orange' size={25}/>
                      <Text style={{ color: 'orange',fontSize: 11 }}>New Day</Text>
      </TouchableOpacity> 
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
      borderRadius: 4,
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
  floating:{
    borderWidth: 1,
    borderColor: 'orange',
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    position: 'absolute',
    top: 250,
    right: 5,
    height: 50,
    backgroundColor: 'rgb(42, 13, 54)',
    borderRadius: 50,
  },
  
  });