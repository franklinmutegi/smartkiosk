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

const image = require('../assets/background2.jpg');
const { width, height } = Dimensions.get('screen');

export default function UpdateProductStock({route, navigation }) {

  const { itemid,companyname} = route.params; 

  const [productId, setProductId] = useState(itemid);
  const [description, setDescription] = useState('');
  const [currentStock,setCurrentStock] = useState(0);
  const [currentOldStock,setCurrentOldStock] = useState(0);
  const [buyingPrice, setBuyingPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stockBuyTotal,setStockBuyTotal] = useState(0);
  const [stockSellTotal,setStockSellTotal] = useState(0);
  const [olddescription, setOldDescription] = useState('');
  const [oldbuyingPrice, setOldBuyingPrice] = useState(0);
  const [oldsellingPrice, setOldSellingPrice] = useState(0);

  const currentstock = useRef(null);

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

  //Handle QR Scan and Camera 

  useEffect(() => {

    async function getProductDetails(){

      firebase.initializeApp(keys.firebaseConfig);
      
            let doc = await firebase
            .firestore()
            .collection('systemsmartkiosk/'+companyName+'/stocklist')
            .doc(productId)
            .get();
      
            if (!doc.exists){
              Alert.alert('ERROR Stock data NOT found!')
            } else {
              let dataObj = doc.data();
              setProductId(dataObj.productid);   
              setOldDescription(dataObj.description);
              setCurrentOldStock(dataObj.currentstock);
              setOldBuyingPrice(dataObj.buyingprice);
              setOldSellingPrice(dataObj.sellingprice); 
              setImageUrl(dataObj.imageurl)              
            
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
     getProductDetails();
  }, []);
  async function updateStockList() {
   
    const db = firebase.firestore();
    const db2 = firebase.firestore();
    const db3 = firebase.firestore();


        let productidno = '';
        productidno = productId.toString();

        if (!currentStock) {         
          Alert.alert('Error','Please Enter Valid Stock Quantity !',[{text: 'Ok',onPress: () => 
            currentstock.current.focus(),},],{ cancelable: false });           
          return;
        }

           db.collection('systemsmartkiosk/'+companyName+'/stocklist')
             .doc(productidno)
            .set({
                 currentstock:currentStock,
                 stockbuyprice:(currentStock*oldbuyingPrice),
                 stocksellprice:(currentStock*oldsellingPrice),

                 },{merge:true}); 

                 db2.collection('systemsmartkiosk/'+companyName+'/stocklist')
             .doc('stocktotal')
            .set({
                 stockbuytotal:(stockBuyTotal*1)+(currentStock*oldbuyingPrice),
                 stockselltotal:(stockSellTotal*1)+(currentStock*oldsellingPrice),

                 },{merge:true}); 

                 db3.collection('systemsmartkiosk/'+companyName+'/dailystocklist')
                 .doc(productidno)
                .set({
                     currentstock:currentStock,
    
                     },{merge:true});
                 
        Alert.alert('Success','Stock Record Updated!',[{text: 'Ok',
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
      <Text style={styles.titleText1}>Update Stock Details</Text>
    </View>
      <View style={styles.card}>
      <Text style={styles.titleText}>PRODUCT ID______: {productId}</Text>
      <Text style={styles.titleText}>DESCRIPTION_____: {olddescription}</Text>
      <Text style={styles.titleText}>INITIAL STOCK_: {currentOldStock}</Text>     
      <Text style={styles.titleText}>BUYING PRICE____: {oldbuyingPrice}</Text>
      <Text style={styles.titleText}>SELLING PRICE___: {oldsellingPrice}</Text>
      </View>
    <View style={styles.cardn}> 
      {currentOldStock?<Text style={styles.titleText}>INITIAL STOCK ALREADY SET</Text>
      :<FormInputRef autoFocus={true} 
        ref={currentstock}
        labelName='Initial Stock Quantity'
        keyboardType='numeric'
        value={currentStock}
        onChangeText={(setstock) => setCurrentStock(setstock)}
      />}
      <Text style={styles.titleText}>STOCK BUY PRICE__: {currentOldStock*oldbuyingPrice}</Text>     
      <Text style={styles.titleText}>STOCK SELL PRICE_: {currentOldStock*oldsellingPrice}</Text>
   </View>
      <View style={styles.cardc}> 
      <FormButton
        title='Update All'
        icon='creation'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={updateStockList}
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
    backgroundColor: 'rgba(247, 156, 20, 0.34)',     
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
    backgroundColor:'rgba(53, 4, 94, 0.43)', 
    shadowColor: 'orange',
    elevation: 0,
    marginTop: 1,
    padding: 5,
    width: '99%',
    alignItems: 'center',
    
  },
  cardn: {    
    borderRadius: 4,
    backgroundColor: 'rgba(53, 4, 94, 0.43)', 
    shadowColor: 'white',   
    elevation: 0,
    padding: 10,
    width: '80%',
    alignItems: 'center',
    marginTop: 1,
    
  },
  card: {    
    borderRadius: 5,
    backgroundColor: 'rgba(53, 4, 94, 0.43)', 
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 15,
    marginTop: 1,
    width: '99%',
    alignItems: 'flex-start',
    
  },
  cardc: {
    backgroundColor: 'rgba(53, 4, 94, 0.43)', 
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