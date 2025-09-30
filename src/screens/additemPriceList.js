import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {Button,TextInput, Modal, FlatList, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';
import { Divider, List, Title, Searchbar } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import FormInputRef from '../components/formInputref';
import Loading from '../components/loading.js';

//import { faCamera } from '@fortawesome/free-solid-svg-icons';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
export default function AddItemPriceList ({ route,navigation }) {
  
  const {transactionid,companyname,clientname} = route.params;

  const image = require('../assets/background3.jpg');  
  const [loading, setLoading] = useState(false); 

  firebase.initializeApp(keys.firebaseConfig);
  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;

  const [data, setData] = useState ([]);
  const [companyName, setCompanyName] = useState (companyname);
  const [transactionId, setTransactionId] = useState(transactionid);
  const [clientName, setClientName] = useState(clientname);
  const [salesTotal, setSalesTotal] = useState(0);
  const [stockBuyTotal,setStockBuyTotal] = useState(0);
  const [stockSellTotal,setStockSellTotal] = useState(0);
  const [itemId, setItemId] = useState(0);  
  const [number, setNumber] = useState(1);  
  const [balanceDue, setBalanceDue] = useState(0);
  let i = 0;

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
            .collection('systemsmartkiosk/'+companyName+'/stocklist')
            .doc('stocktotal')
            .get();
      
            if (!doc2.exists){
              Alert.alert('ERROR Stock data NOT found!')
            } else {
              let dataObj = doc2.data();
              setStockBuyTotal(dataObj.stockbuytotal);  
              setStockSellTotal(dataObj.stockselltotal);  
                 
            }
        }
        getBusinessName();
    async function getPriceList(){
      
      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/pricelist')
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
    getPriceList();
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
    

      async function getProductDetails(productid) {
        setLoading(true);
        console.log('data scanned', productid);
      
        try {
          const doc = await firebase.firestore()
            .collection(`systemsmartkiosk/${companyName}/pricelist`)
            .doc(productid)
            .get();
      
          if (!doc.exists) {
            Alert.alert('ERROR Product Record NOT found!');
          } else {
            const dataObj = doc.data();
            console.log('product details', dataObj);
            getSalesTotal(dataObj);
          }
        } catch (error) {
          console.error('Error fetching product details:', error);
          Alert.alert('Error fetching product details!');
        } 
      }   
    
      async function getSalesTotal(dataObjProduct) {
        try {
          const doc2 = await firebase.firestore()
            .collection(`systemsmartkiosk/${companyName}/sales/cashsales/${transactionId}`)
            .doc('totals')
            .get();
      
          if (!doc2.exists) {
            Alert.alert('ERROR Sales Record NOT found!');
          } else {
            const dataObj = doc2.data();
            setSalesTotal(dataObj.salestotal);
            console.log('sales total', dataObj.salestotal, 'item id', dataObj.itemid, 'dataobj', dataObjProduct);
      
            addSalesList(dataObjProduct, dataObj);
          }
        } catch (error) {
          console.error('Error fetching sales total:', error);
          Alert.alert('Error fetching sales total!');
        }
      }
    
        async function addSalesList(dataObjProduct, dataObj) {
          const {
            productid,
            description,
            currentstock,
            buyingprice,
            imageurl,
            sellingprice,
          } = dataObjProduct;
        
          let itemid = dataObj.itemid;
          let salestotal = dataObj.salestotal;
          let balancedue = dataObj.balancedue;
        
          let sales = salestotal * 1;
          let balance = balancedue * 1;
        
          const db = firebase.firestore();
        
          for (; i < number; ) {
            itemid = (parseInt(itemid) + 1).toString();
            setItemId(itemid);
        
            sales += sellingprice * 1;
            setSalesTotal(sales);
        
            balance += sellingprice * 1;
            setBalanceDue(balance);
        
            await db
              .collection(
                'systemsmartkiosk/' + companyName + '/sales/cashsales/' + transactionId
              )
              .doc(itemid)
              .set(
                {
                  itemid: itemid,
                  clientname: clientName,
                  productid: productid,
                  description: description,
                  currentstock: currentstock,
                  buyingprice: buyingprice,
                  sellingprice: sellingprice,
                  imageurl: imageurl,
                  salestotal: sales,
                  currentdate: currentdate,
                  currenttime: currenttime,
                },
                { merge: true }
              );
        
            i++;
          }
        
          addTotalSales(itemid, sales, balance);
          updateStock(dataObjProduct);
          updateDailySales(dataObjProduct);
        }
        
    
        async function addTotalSales(itemid, sales, balance) {
          const db = firebase.firestore();
        
          try {
            // Update 'totals' document
            await db.collection(`systemsmartkiosk/${companyName}/sales/cashsales/${transactionId}`)
              .doc('totals')
              .set({
                salestotal: sales,
                balancedue: balance,
                transactionid: transactionId,
                itemid: itemid,
                clientname: clientName,
                currentdate: currentdate,
                currenttime: currenttime,
              }, { merge: true });
        
            // Update 'saleslist' document
            await db.collection(`systemsmartkiosk/${companyName}/sales/cashsales/saleslist`)
              .doc(transactionId)
              .set({
                salestotal: sales,
                balancedue: balance,
                currentdate: currentdate,
                currenttime: currenttime,
              }, { merge: true });
        
          } catch (error) {
            console.error('Error updating sales records:', error);
            Alert.alert('Error updating sales records!');
          }
        }
        
  // Update stock after a sale
async function updateStock(dataObjProduct) {
  try {
    const { productid } = dataObjProduct;
    const doc = await firebase.firestore()
      .collection(`systemsmartkiosk/${companyName}/stocklist`)
      .doc(productid)
      .get();

    if (!doc.exists) {
      Alert.alert('ERROR Stock Record NOT found!');
      return;
    }

    const dataObj = doc.data();
    const updatedStock = (dataObj.currentstock * 1) - number*1;
    updateStockAll(dataObjProduct, updatedStock);

  } catch (error) {
    console.error("Error updating stock:", error);
    Alert.alert('Error', 'An error occurred while updating the stock.');
  }
}

// Update stock information in the database
async function updateStockAll(dataObjProduct, currentstock) {
  try {
    const { productid, buyingprice, sellingprice } = dataObjProduct;
    const db = firebase.firestore();

    // Update stocklist document for the product
    await db.collection(`systemsmartkiosk/${companyName}/stocklist`)
      .doc(productid)
      .set({
        productid,
        currentstock,
        buyingprice,
        sellingprice,
        stockbuyprice: currentstock * buyingprice,
        stocksellprice: currentstock * sellingprice
      }, { merge: true });

      // Update dailystocklist        
        await db.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
               .doc(productid)
               .set({
               currentstock,
               },{merge:true});

    // Update stocktotal document
    await db.collection(`systemsmartkiosk/${companyName}/stocklist`)
      .doc('stocktotal')
      .set({
        stockbuytotal: (stockBuyTotal * 1) - (number * buyingprice),
        stockselltotal: (stockSellTotal * 1) - (number * sellingprice)
      }, { merge: true });

  } catch (error) {
    console.error("Error updating stock data:", error);
    Alert.alert('Error', 'An error occurred while updating the stock data.');
  }
}

// Update daily sales after an item is sold
async function updateDailySales(dataObjProduct) {
  try {
    const { productid } = dataObjProduct;
    const doc = await firebase.firestore()
      .collection(`systemsmartkiosk/${companyName}/dailysaleslist/${yearmonth}/${today}`)
      .doc(productid)
      .get();

    if (!doc.exists) {
      Alert.alert('ERROR Daily Sales Record NOT found!');
      return;
    }

    const dataObj = doc.data();
    const updatedSalesStock = (dataObj.salesstock * 1) + number*1;
    updateDailySalesAll(dataObjProduct, updatedSalesStock);

  } catch (error) {
    console.error("Error updating daily sales:", error);
    Alert.alert('Error', 'An error occurred while updating the daily sales.');
  }
}

// Update daily sales information in the database
async function updateDailySalesAll(dataObjProduct, salesstock) {
  try {
    const { productid, buyingprice, sellingprice } = dataObjProduct;
    const db = firebase.firestore();

    await db.collection(`systemsmartkiosk/${companyName}/dailysaleslist/${yearmonth}/${today}`)
      .doc(productid)
      .set({
        productid,
        salesstock,
        buyingprice,
        sellingprice,
        salesbuyprice: salesstock * buyingprice,
        salessellprice: salesstock * sellingprice,
        currentdate,
        currenttime
      }, { merge: true });

    setLoading(false);

    const message = number === 1
      ? 'Item Added to List!'
      : `${number} Items Added to List!`;

    Alert.alert('Success', message, [{
      text: 'Ok',
      onPress: () => navigation.goBack(),
    }], { cancelable: false });

  } catch (error) {
    console.error("Error updating daily sales data:", error);
    Alert.alert('Error', 'An error occurred while updating the daily sales data.');
  }
}
// loading component 

if (loading) {
  return <Loading />;
}

//main return
  return (
    <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}>
     <View style={styles.container1}>       
      <View style={styles.cardt}>
      <FormInputRef autoFocus={true}
       // ref={}
        labelName='Quantity of Item to be Selected'
       value={number}
        autoCapitalize='none'
        keyboardType='numeric'
        onChangeText={(setsellingprice) => setNumber(setsellingprice)}
      />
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
            onPress={()=>getProductDetails(Notification.productid)}>
          <View style={styles.card}> 
          <Image source={{uri: Notification.imageurl}} style={{resizeMode:'cover',width: 60, height: 100, borderRadius: 5,}} />              
           </View>  
            <View style={styles.carda}>
             <Text style={styles.namet}>PRODUCT ID__: {Notification.productid}</Text> 
             <Text style={styles.name}>DESCRIPTION_: {Notification.description}</Text>              
             <Text style={styles.name}>BUYING_KSH__: {Notification.buyingprice}</Text> 
             <Text style={styles.name}>SELLING_KSH_: {Notification.sellingprice}</Text>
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
    },cardt: {    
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