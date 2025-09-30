import React, { useContext, useState,useEffect,useRef  } from 'react';
import { StyleSheet,TextInput,Dimensions, View,Alert,Image, Text,ImageBackground,Button, ScrollView,TouchableOpacity } from 'react-native';
import { IconButton, Title } from 'react-native-paper';
import { Asset } from 'expo-asset';
import { StatusBar } from 'expo-status-bar';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
//import { TextInput } from 'react-native-paper';
//import { BarCodeScanner } from 'expo-barcode-scanner';
import { CameraType, CameraView, Camera } from 'expo-camera';

import FormButton from '../components/formButton.js';
import FormInput from '../components/formInput.js';
import Loading from '../components/loading.js';
import FormInputRef from '../components/formInputref.js';
import { AuthContext } from '../context/authProvider.js';
import { auth, app } from '../firebase/index.js';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys.js';
import "firebase/compat/storage"

import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useActionState } from 'react';

const image = require('../assets/background1.jpg');
const { width, height } = Dimensions.get('screen');

export default function UpdateDailyStock({route, navigation }) {

  const { itemid,companyname} = route.params; 

  const [productId, setProductId] = useState(itemid);
  const [description, setDescription] = useState('');
  const [currentStock,setCurrentStock] = useState(0);
  const [stockBuyTotal,setStockBuyTotal] = useState(0);
  const [stockSellTotal,setStockSellTotal] = useState(0);
  const [dailyStock, setDailyStock] = useState(0);
  const [dailyStockCurrent, setDailyStockCurrent] = useState(0);
  const [dailyStockBuyTotal,setDailyStockBuyTotal] = useState(0);
  const [dailyStockSellTotal,setDailyStockSellTotal] = useState(0);
  const [olddescription, setOldDescription] = useState('');
  const [oldbuyingPrice, setOldBuyingPrice] = useState('');
  const [oldsellingPrice, setOldSellingPrice] = useState('');

  const dailystock = useRef(null);

  const [dest, setDest] = useState('');
  const imgDir = FileSystem.documentDirectory + 'images/'; 
  const [imgUrl, setImgUrl] = useState('');
  
  const { logout } = useContext(AuthContext);

  firebase.initializeApp(keys.firebaseConfig);
   const storage = firebase.storage;

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  let currentUserName = auth.currentUser.displayName;
  const [loading, setLoading] = useState(false);

  const [workNo, setWorkNo] = useState(100000);
  const [companyName, setCompanyName] = useState (companyname);
  const [imageUrl, setImageUrl] = useState ('')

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

/*
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const showDatePicker = () => {
    setDatePickerVisible(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisible(false);
  };

  const handleConfirm = (date) => {
    setSelectedDate(date);
    setDueDate(date.toLocaleDateString());
    hideDatePicker();
  };
*/
  //Handle QR Scan and Camera 

  useEffect(() => {

    async function getProductDetails(){

      firebase.initializeApp(keys.firebaseConfig);
      
            let doc = await firebase
            .firestore()
            .collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
            .doc(productId)
            .get();
      
            if (!doc.exists){
              Alert.alert('ERROR Product data NOT found!')
            } else {
              let dataObj = doc.data();
              setProductId(dataObj.productid);   
              setOldDescription(dataObj.description);
              //setCurrentStock(dataObj.currentstock);
              setDailyStock(dataObj.dailystock);
              setOldBuyingPrice(dataObj.buyingprice);
              setOldSellingPrice(dataObj.sellingprice); 
              setImageUrl(dataObj.imageurl)              
            
            }

            let doc2 = await firebase
            .firestore()
            .collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
            .doc('dailystocktotal')
            .get();
      
            if (!doc2.exists){
              Alert.alert('ERROR Stock data NOT found!')
            } else {
              let dataObj = doc2.data();
              setDailyStockBuyTotal(dataObj.dailystockbuytotal);  
              setDailyStockSellTotal(dataObj.dailystockselltotal);                        
            
            }

             let doc3 = await firebase
                        .firestore()
                        .collection('systemsmartkiosk/'+companyName+'/stocklist')
                        .doc('stocktotal')
                        .get();
                  
                        if (!doc3.exists){
                          Alert.alert('ERROR Stock data NOT found!')
                        } else {
                          let dataObj = doc3.data();
                          setStockBuyTotal(dataObj.stockbuytotal);  
                          setStockSellTotal(dataObj.stockselltotal);                        
                        
                        }

                        let doc4 = await firebase
                        .firestore()
                        .collection('systemsmartkiosk/'+companyName+'/stocklist')
                        .doc(productId)
                        .get();
                  
                        if (!doc4.exists){
                          Alert.alert('ERROR Stock data NOT found!')
                        } else {
                          let dataObj = doc4.data();
                          setCurrentStock(dataObj.currentstock);                         
                        
                        }

     }
     getProductDetails();
  }, []);
  async function updateDailyStockList() {
   
    const db = firebase.firestore();
    const db2 = firebase.firestore();
    const db3 = firebase.firestore();
    const db4 = firebase.firestore();

        let productidno = '';
        productidno = productId.toString();

        if (!dailyStockCurrent) {         
          Alert.alert('Error','Please Enter Valid Daily Stock Quantity !',[{text: 'Ok',onPress: () => 
            dailystock.current.focus(),},],{ cancelable: false });           
          return;
        }

           db.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
             .doc(productidno)
            .set({
                 dailystock:(parseInt(dailyStockCurrent)+parseInt(dailyStock)),
                 dailybuyprice:((parseInt(dailyStockCurrent)+parseInt(dailyStock))*oldbuyingPrice),
                 dailysellprice:((parseInt(dailyStockCurrent)+parseInt(dailyStock))*oldsellingPrice),
                 currentstock:(parseInt(currentStock)+parseInt(dailyStockCurrent)),

                 },{merge:true}); 

                 db2.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
                 .doc('dailystocktotal')
                .set({
                   dailystockbuytotal:(dailyStockBuyTotal*1)+(dailyStockCurrent*oldbuyingPrice),
                   dailystockselltotal:(dailyStockSellTotal*1)+(dailyStockCurrent*oldsellingPrice),
    
                     },{merge:true});

                 db3.collection('systemsmartkiosk/'+companyName+'/stocklist')
                 .doc(productidno)
                .set({
                   currentstock:((currentStock*1)+(dailyStockCurrent*1)),
                   stockbuyprice:(((currentStock*1)+(dailyStockCurrent*1))*oldbuyingPrice),
                   stocksellprice:(((currentStock*1)+(dailyStockCurrent*1))*oldsellingPrice),
    
                     },{merge:true});

                     db4.collection('systemsmartkiosk/'+companyName+'/stocklist')
                     .doc('stocktotal')
                    .set({
                       stockbuytotal:(stockBuyTotal*1)+(dailyStockCurrent*oldbuyingPrice),
                       stockselltotal:(stockSellTotal*1)+(dailyStockCurrent*oldsellingPrice),
        
                         },{merge:true});
                 
        Alert.alert('Success','Daily Stock Record Updated!',[{text: 'Ok',
          onPress: () => navigation.goBack(),},],{ cancelable: false });
  }

    if (loading) {
        return <Loading />;
      }
 
  return (    
    <View style={styles.container}>
     <ImageBackground source={image} style={styles.image}>
     <ScrollView scrollEnabled={false}>
     <View name='view' style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Update Daily Stock Details</Text>
    </View>
      <View style={styles.card}>
      <Text style={styles.titleText}>PRODUCT ID______: {productId}</Text>
      <Text style={styles.titleText}>DESCRIPTION_____: {olddescription}</Text>
      <Text style={styles.titleText}>CURRENT STOCK_: {currentStock}</Text>     
      <Text style={styles.titleText}>TODAYS STOCK___: {((dailyStockCurrent*1)+(dailyStock*1))}</Text>  
      <Text style={styles.titleText}>BUYING PRICE____: {oldbuyingPrice}</Text>
      <Text style={styles.titleText}>SELLING PRICE___: {oldsellingPrice}</Text>
      </View>
    <View style={styles.cardn}> 
      <FormInputRef autoFocus={true} 
        ref={dailystock}
        labelName='Daily Stock Quantity'
        keyboardType='numeric'
        value={dailyStockCurrent}
        onChangeText={(setdailystock) => setDailyStockCurrent(setdailystock)}
      />
      <Text style={styles.titleText}>DAILY-STOCK BUY PRICE__: {dailyStockCurrent*oldbuyingPrice}</Text>     
      <Text style={styles.titleText}>DAILY-STOCK SELL PRICE_: {dailyStockCurrent*oldsellingPrice}</Text>
   </View>
      <View style={styles.cardc}> 
      <FormButton
        title='Update All'
        icon='creation'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={updateDailyStockList}
      />
      <FormButton
        title='Back'
        icon='arrow-left-circle'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress= { () => navigation.goBack()}
      />
      </View>
      </View>
      </ScrollView>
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
    paddingBottom: 0,
  },
  container1: {
    backgroundColor: 'rgba(0, 165, 0, 0.17)',       
    flex: 1,  
    alignItems: 'center',
    height: height,
  },
  container2: {
    backgroundColor: 'purple',        
    elevation: 5, 
    borderRadius: 65, 
    alignItems: 'center',
    shadowColor: 'purple',
  },
  image: {
    flex:1,
    resizeMode:'cover',
    justifyContent:'center',
  },
  input: {
    marginTop: 5,
    marginBottom: 5,
    width: width / 1.5,
    height: height / 15
  },
  titleText: {
    fontSize: 18,
    marginBottom: 5, 
    fontWeight:300,  
    color:'white', 
  },
  loginButtonLabel: {
    fontSize: 16,
    color:'white'
  },
  navButtonText: {
    fontSize: 14
  },
  navButton: {
    marginTop: 10
  },
  titleText1: {
    fontSize: 22,
    marginBottom: 2,
    color:'white'
  },
  cardt: {    
    borderRadius: 4,
    backgroundColor: 'rgba(0, 149, 248, 0.47)', 
    shadowColor: 'orange',
    elevation: 0,
    padding: 5,    
    marginTop: 1,
    width: '99%',
    alignItems: 'center',
    
  },
  cardn: {    
    borderRadius: 4,
    backgroundColor: 'rgba(0, 149, 248, 0.48)', 
    shadowColor: 'white',   
    elevation: 0,
    padding: 10,
    width: '80%',
    alignItems: 'center',
    marginTop: 1,
    
  },
  card: {    
    borderRadius: 5,
    backgroundColor: 'rgba(0, 149, 248, 0.48)', 
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 15,
    marginTop: 1,
    width: '99%',
    alignItems: 'flex-start',
    
  },
  cardc: {
    backgroundColor: 'rgba(0, 149, 248, 0.47)', 
    shadowColor: 'white',
    borderRadius: 4,
    elevation:0,    
    marginTop: 1,
    width: '80%',
    alignItems: 'center',       
    paddingVertical: 0,
  },
  cameraContainer: {
    width: '70%',    
    aspectRatio: 2,
    overflow: 'hidden',
    borderRadius: 1,
    marginBottom: 2,
    
  },
  camera: {
    flex: 1,
  },
  card1: {    
    borderRadius: 2,
    shadowColor: '#ff9800',
    elevation: 1,
    padding: 5,
    marginTop: 5,
    width: '100%',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#ff9800',
    borderRadius: 25,
    padding: 10,
    marginTop: 2,    
    alignItems: 'center',
    flexDirection: 'row',
    marginHorizontal: 10,
  },
});