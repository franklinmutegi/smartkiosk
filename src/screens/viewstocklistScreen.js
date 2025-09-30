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
export default function ViewStockList ({ navigation }) {
  
  const image = require('../assets/background2.jpg');
  firebase.initializeApp(keys.firebaseConfig);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  const [data, setData] = useState ([]);
  const [companyName, setCompanyName] = useState ('');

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
        }
        getBusinessName();
    async function getStockList(){
      
      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/stocklist')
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
    getStockList();
  },[companyName]);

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
      <Text style={styles.titleText1}>Initial Stock List</Text>
      <Searchbar
        placeholder='Search for a Product'
        onChangeText={onChangeSearch}
        value={searchQuery}
      />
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
            onPress={()=>navigation.navigate('UpdateProductStock',{itemid:Notification.productid,companyname:companyName})}>
          <View style={styles.card}> 
          <Image source={{uri: Notification.imageurl}} style={{resizeMode:'cover',width: 60, height: 100, borderRadius: 5,}} />              
           </View>  
            <View style={styles.carda}>
              <Text style={styles.namet}>PRODUCT ID________: {Notification.productid}</Text> 
              <Text style={styles.name}>DESCRIPTION_______: {Notification.description}</Text>              
              <Text style={styles.name}>CURRENT STOCK___: {Notification.currentstock}</Text> 
              <Text style={styles.name}>STOCK BUY PRICE__: {Notification.stockbuyprice}</Text> 
              <Text style={styles.name}>STOCK SELL PRICE_: {Notification.stocksellprice}</Text>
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
      backgroundColor: 'rgba(247, 156, 20, 0.34)',    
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
    },
    cardt: {    
      borderRadius: 4,
      backgroundColor: 'rgba(53, 4, 94, 0.43)', 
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
    backgroundColor: 'rgba(53, 4, 94, 0.43)', 
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 2,
    marginTop: 1,
    marginLeft: 1,
    width: '99%',
    alignItems: 'center',
  },
  cardat: {    
    borderRadius: 0,
    backgroundColor: '#bbbbbb',
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 0,
    marginTop: 5,
    marginLeft: 2,
    marginRight: 2,
    width: '80%',
    alignItems: 'center',  
    flexDirection: 'column', 
  },
  
  });