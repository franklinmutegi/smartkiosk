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
export default function ViewDailyStock ({ navigation }) {
  
  const image = require('../assets/background1.jpg');
  firebase.initializeApp(keys.firebaseConfig);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  const [data, setData] = useState ([]);
  const [companyName, setCompanyName] = useState ('');
  const [dailyStockBuyTotal,setDailyStockBuyTotal] = useState(0);
  const [dailyStockSellTotal,setDailyStockSellTotal] = useState(0);
  const isFocused = useIsFocused();

  const [filteredData, setFilteredData] = useState([]);
  const onChangeSearch = query => setSearchQuery(query);
  const [searchQuery, setSearchQuery] = useState('');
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
               .collection('systemsmartkiosk/'+companyName+'/dailystocklist')
               .doc('dailystocktotal')
               .get();
         
               if (!doc2.exists){
                 Alert.alert('No Daily Stock data found!')
               } else {
                 let dataObj = doc2.data();
                 setDailyStockBuyTotal(dataObj.dailystockbuytotal); 
                 setDailyStockSellTotal(dataObj.dailystockselltotal);    
                                
               }
               console.log('dailystocktotal',dailyStockBuyTotal,dailyStockSellTotal);
        }
        getBusinessName();
    async function getDailyStock(){
      
      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/dailystocklist')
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
      });
    }
    getDailyStock();
  },[companyName,isFocused]);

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

    async function newDayAlert() {
      Alert.alert('Alert','Daily Stocks and Sales will be RESET!',[{text: 'Ok',  
                      onPress:() => initiateNewDay(),},{text: 'Cancel',},],{ cancelable: true });
    }

    async function initiateNewDay() {
       
      let productid = 0;

      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/dailystocklist')
      .where('productid','!=',null)
      .onSnapshot(querySnapshot => {
        
        querySnapshot.forEach(documentSnapshot => {
         
          productid = (documentSnapshot.data().productid);
          resetProduct(productid);

          });
        });  
       resetProductTotals();

      }

      async function resetProduct(productid) {
        
        const db = firebase.firestore();
        const db2 = firebase.firestore();
               
     await  db.collection('systemsmartkiosk/'+companyName+'/dailystocklist')
                 .doc(productid)
                 .set({
                       productid: productid,
                       dailystock:0,
                       dailybuyprice:0,
                       dailysellprice:0
                  },{merge:true});
                 
            await db2.collection('systemsmartkiosk/'+companyName+'/dailysaleslist')
                  .doc(productid)
                  .set({
                        productid: productid,
                        salesstock:0,
                        salesbuyprice:0,
                        salessellprice:0
                   },{merge:true});
      }

      async function resetProductTotals() {
        
        const db = firebase.firestore();
        const db2 = firebase.firestore();
               
       await db.collection('systemsmartkiosk/'+companyName+'/dailystocklist')
                 .doc("dailystocktotal")
                 .set({
                       dailystockbuytotal:0,
                       dailystockselltotal:0
                  },{merge:true});
                 
          await db2.collection('systemsmartkiosk/'+companyName+'/dailysaleslist')
                  .doc('salestotal')
                  .set({
                        dailysalesbuytotal:0,
                        dailysalesselltotal:0
                   },{merge:true});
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
      <TouchableOpacity style={styles.floating} onPress={initiateNewDay}>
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