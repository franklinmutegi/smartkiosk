/* This file has been downloaded from rnexamples.com */
/* If You want to help us please go here https://www.rnexamples.com/help-us */
import React, { useEffect,useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList,View,Image,Modal, Text, StyleSheet,Dimensions,ImageBackground, TouchableOpacity } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import { Divider, List, Title, Searchbar } from 'react-native-paper';
import FormInputRef from '../components/formInputref.js';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';


const Reports = ({ navigation }) => {

  firebase.initializeApp(keys.firebaseConfig);
  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  const image = require('../assets/background3.jpg');
  const { width, height } = Dimensions.get('screen');

  const [clientListVisible, setClientListVisible] = useState(false); 
  const [clientListVisibleOnline, setClientListVisibleOnline] = useState(false);

  const [data, setData] = useState ([]);
  const [tabData, setTabData] = useState ([]);
  const [tabDataOnline, setTabDataOnline] = useState ([]);
  const [companyName, setCompanyName] = useState ('');
  const isFocused = useIsFocused();
  
  const [filteredData, setFilteredData] = useState([]);
  const onChangeSearch = query => setSearchQuery(query);
  const [searchQuery, setSearchQuery] = useState('');

  const [filteredDataOnline, setFilteredDataOnline] = useState([]);
  const onChangeSearchOnline = query => setSearchQueryOnline(query);
  const [searchQueryOnline, setSearchQueryOnline] = useState('');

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
                   console.log('company name tab sale',companyName) 
                                  
                 }
          }
          getBusinessName();
          clientList();
          isTabVisible();
          clientListOnline();
          isTabVisibleOnline();
      
    },[isFocused,clientListVisible,clientListVisibleOnline]);

    async function isTabVisible() {
      
        if(!isFocused){
          setClientListVisible(false);
        }

    }

    async function isTabVisibleOnline() {
      
      if(!isFocused){
        setClientListVisibleOnline(false);
      }

  }
  useEffect(() => {
    const searchFilterFunction = (text) => {
        if(text){  
          
          console.log('text',text) 
            const newData = tabData.filter(item => {        
              
              if(item.clientname){ 
               const itemData = item.clientname ? item.clientname.toUpperCase() : ''.toUpperCase();
                const textData = text.toUpperCase();
                console.log('item first name',item.clientname)
                return itemData.indexOf(textData) > -1;
              }
            })
            setFilteredData(newData);
            //console.log('filtered data',filteredData)        
        } else {
            setFilteredData(tabData);
           // console.log('no data',filteredData)
        }
    }
    
    searchFilterFunction(searchQuery)
    },[searchQuery,clientListVisible]);

    useEffect(() => {
      const searchFilterFunction = (text) => {
          if(text){  
            
            console.log('text',text) 
              const newData = tabDataOnline.filter(item => {        
                
                if(item.clientname){ 
                 const itemData = item.clientname ? item.clientname.toUpperCase() : ''.toUpperCase();
                  const textData = text.toUpperCase();
                  console.log('item first name',item.clientname)
                  return itemData.indexOf(textData) > -1;
                }
              })
              setFilteredDataOnline(newData);
              //console.log('filtered data',filteredData)        
          } else {
              setFilteredDataOnline(tabDataOnline);
             // console.log('no data',filteredData)
          }
      }
      
      searchFilterFunction(searchQueryOnline)
      },[searchQueryOnline,clientListVisibleOnline]);

    async function clientList() {

      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
      .where('clientname', '!=', null)
      .onSnapshot(querySnapshot => {
        const tabdata = [];
    
       querySnapshot.forEach(documentSnapshot => {
    
        tabdata.push({
            ...documentSnapshot.data(),
            key: documentSnapshot.id,
          });
        });    
        setTabData(tabdata);
        setFilteredData(tabdata)          
      });
    }

    async function clientListOnline() {

      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/sales/onlinesales/saleslist')
      .where('clientname', '!=', null)
      .onSnapshot(querySnapshot => {
        const tabdataonline = [];
    
       querySnapshot.forEach(documentSnapshot => {
    
        tabdataonline.push({
            ...documentSnapshot.data(),
            key: documentSnapshot.id,
          });
        });    
        setTabDataOnline(tabdataonline);
        setFilteredDataOnline(tabdataonline)          
      });
    }

    // Return for Cash Clients
 const showClientList =  () =>{
 
    return (
        <Modal  transparent={true}
        visible={clientListVisible}
        onRequestClose={() => setClientListVisible(false)}>
       <View  style={{ backgroundColor: 'rgba(0, 165, 0, 0.34)', flex:1}}>
        <View style={styles.root}>
         <ImageBackground source={image} style={styles.image}>
        <View  style={{ backgroundColor: 'rgba(0, 165, 0, 0.34)',  flex:1}}>    
          <View style={styles.cardt}>     
          <Searchbar
            placeholder='Name of Client'
            onChangeText={onChangeSearch}
            value={searchQuery}
          />
        </View>        
        <FlatList 
          style={styles.root}
          data={filteredData}
          keyExtractor={item => item.transactionid}
          renderItem={item => {   
    
            const Notification = item.item
                 
            return (          
              <View style={styles.cardp}> 
               <TouchableOpacity  style={{ flexDirection: 'row'}}
                onPress={()=> navigation.navigate('CashSaleReport',
                {transactionid:Notification.transactionid,companyname:companyName,clientname:Notification.clientname})}> 
                <View style={[styles.carda,{ padding:10}]}>
                 <Text style={styles.namet}>TRANSACTION ID_: {Notification.transactionid}</Text> 
                 <Text style={styles.name}>CLIENT NAME_____: {Notification.clientname}</Text> 
                </View>    
            </TouchableOpacity>     
          </View>
           )
          }}      
        />  
        </View>  
        </ImageBackground> 
       </View>                           
      </View>
    </Modal>
      );
    }

    // Return for Online Clients

    const showClientListOnline =  () =>{
 
      return (
          <Modal  transparent={true}
          visible={clientListVisibleOnline}
          onRequestClose={() => setClientListVisibleOnline(false)}>
         <View  style={{ backgroundColor: 'rgba(0, 165, 0, 0.34)', flex:1}}>
          <View style={styles.root}>
           <ImageBackground source={image} style={styles.image}>
          <View  style={{ backgroundColor: 'rgba(0, 165, 0, 0.34)',  flex:1}}>    
            <View style={styles.cardt}>     
            <Searchbar
              placeholder='Name of Client'
              onChangeText={onChangeSearchOnline}
              value={searchQueryOnline}
            />
          </View>        
          <FlatList 
            style={styles.root}
            data={filteredDataOnline}
            keyExtractor={item => item.transactionid}
            renderItem={item => {   
      
              const Notification = item.item
                   
              return (          
                <View style={styles.cardp}> 
                 <TouchableOpacity  style={{ flexDirection: 'row'}}
                  onPress={()=> navigation.navigate('OnlineClientReport',
                  {transactionid:Notification.transactionid,companyname:companyName,clientname:Notification.clientname})}> 
                  <View style={[styles.carda,{ padding:10},{backgroundColor: 'rgba(75, 2, 12, 0.34)',}]}>
                   <Text style={styles.namet}>TRANSACTION ID_: {Notification.transactionid}</Text> 
                   <Text style={styles.name}>CHECKOUT ID_____: {Notification.cartid}</Text> 
                   <Text style={styles.name}>CLIENT NAME_____: {Notification.clientname}</Text> 
                   <Text style={styles.name}>DATE & TIME_____: {Notification.currentdate}--{Notification.currenttime}</Text> 
                 </View>    
              </TouchableOpacity>     
            </View>
             )
            }}      
          />  
          </View>  
          </ImageBackground> 
         </View>                           
        </View>
      </Modal>
        );
      }

    // The Main Return

  return (
   <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}>
      <View style={styles.container1}>         
    <View style={styles.card}>
      <TouchableOpacity  style={[styles.button,styles.infoButton,,]}
         onPress={() => navigation.navigate('PriceListReport',{companyname:companyName})} >
        <Text style={[styles.buttonText,]}>Pricelist Report</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button,styles.dangerButton,]}
        onPress={() => navigation.navigate('StockListReport',{companyname:companyName})}>
        <Text style={[styles.buttonText,]}>Stock Report</Text>
      </TouchableOpacity>   
</View>
{clientListVisible?<View>{showClientList()}</View>:<View></View>}
{clientListVisibleOnline?<View>{showClientListOnline()}</View>:<View></View>}
<View style={styles.card1}>
      <TouchableOpacity
        style={[styles.button,styles.warningButton,]}
        onPress={() => navigation.navigate('DailyStockReport',{companyname:companyName})}>
        <Text style={[styles.buttonText,]}>Daily Purchases Report</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button,styles.customerButton,]}
        onPress={()=> setClientListVisible(true)}>
        <Text style={[styles.buttonText,]}>Customer Receipts</Text>        
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button,styles.successButton]}
        onPress={() => navigation.navigate('DailySalesReport',{companyname:companyName})}>
        <Text style={[styles.buttonText]}>Daily Sales Reports</Text>
      </TouchableOpacity>      
  </View>
  <View style={styles.card2}>
      <TouchableOpacity
        style={[styles.button,styles.reportButton]}
        onPress={() => navigation.navigate('OnlineSalesReport',{companyname:companyName})}>
        <Text style={[styles.buttonText]}>Online Daily Sales Report</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button,styles.onlineButton]}
        onPress={()=> setClientListVisibleOnline(true)}>
        <Text style={[styles.buttonText]}>Online Customer Report</Text>
      </TouchableOpacity>
  </View>    
   </View>
   </ImageBackground> 
    <StatusBar translucent={true} backgroundColor='transparent' style='light' /> 
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
     flex: 1,           
  },
  image: {
    flex:1,
    resizeMode:'cover',     
  },
  container1: {
    backgroundColor: 'rgba(166, 19, 224, 0.29)',     
    alignItems: 'center',
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    height: 80,  
    marginVertical: 60,
    marginLeft: 10,
    borderRadius: 10,
    elevation: 0,
    color: '#dddddd',
    fontWeight:300,    
  },
  infoButton: {
    backgroundColor: 'rgba(247, 156, 20, 0.34)', 
    borderColor:'#ff9800',
    shadowColor:'#ff9800',
    color: '#ff9800',
  },
  dangerButton: {
    backgroundColor: 'rgba(248, 70, 0, 0.34)', 
    borderColor:'#c4211d',
    shadowColor:'#f44336',
  },
  warningButton: {
    backgroundColor: 'rgba(0, 149, 248, 0.34)', 
    borderColor:'#2196f3',
    shadowColor:'#2196f3',
  },
  successButton: {
    backgroundColor: 'rgba(253, 0, 232, 0.34)', 
    borderColor:'#800080',
    shadowColor:'#800080',
  },
  customerButton: {
    backgroundColor: 'rgba(0, 165, 0, 0.34)', 
    borderColor:'#3aa245',
    shadowColor:'#3aa245',
  }, 
  reportButton: {
    backgroundColor: 'rgba(45, 0, 247, 0.34)',
    borderColor:'#2a3295',
    shadowColor:'#2a3295',
  },
  onlineButton: {
    backgroundColor: 'rgba(75, 2, 12, 0.34)',
    borderColor:'#2a3295',
    shadowColor:'#2a3295',
  },
  buttonText: {
    fontSize: 14,
    paddingHorizontal: 20, 
    color: '#dddddd',  
  },
  buttonColor1:{
    color: '#dddddd',
    fontWeight:300,
  },
  namet: {
    fontSize: 16,
    fontWeight:'bold',
    marginBottom: 2,
    fontWeight:'400',
    padding: 1,  
    color:'white',
     
  },
  name: {
    fontSize: 16,
    marginBottom: 2, 
    fontWeight:'300',
    padding: 1, 
    color:'white',
  },
  card: {
    backgroundColor: 'rgba(20, 1, 36, 0.29)', 
    borderRadius: 2,
    shadowColor:'#3aa245',   
    elevation: 0,
    padding: 2,
    marginTop: 2,    
    width: '98%',
    height:160,
    alignItems: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  card1: {
    backgroundColor: 'rgba(19, 33, 224, 0.51)', 
    borderRadius: 2,
    shadowColor:'#3aa245',   
    elevation: 0,
    padding: 2,
    marginTop: 2,    
    width: '98%',
    height:160,
    alignItems: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  card2: {
    backgroundColor: 'rgba(29, 207, 5, 0.29)', 
    borderRadius: 2,
    shadowColor:'#3aa245',   
    elevation: 0,
    padding: 2,
    marginTop: 2,    
    width: '98%',
    height:160,
    alignItems: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardt: {    
    borderRadius: 2,
    backgroundColor: 'rgba(166, 19, 224, 0.3)',
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 2,
    margin: 0,
    width: '100%',
    alignItems: 'center',
  },
  carda: {    
    borderRadius: 5,
    backgroundColor: 'rgba(0, 149, 248, 0.58)', 
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 2,
    marginTop: 1,
    marginLeft: 1,
    width: '99%',
    alignItems: 'flex-start',  
    flexDirection: 'column', 
  },
  cardp: {    
  borderRadius: 2,
  backgroundColor: 'transparent',
  shadowColor: '#5b3a70',
  shadowRadius: 5,
  elevation: 0,
  padding: 0,
  marginTop: 0,
  width: '100%',
  alignItems: 'center',
},

});

export default Reports;
