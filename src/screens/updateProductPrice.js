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

const image = require('../assets/background3.jpg');
const { width, height } = Dimensions.get('screen');

export default function UpdateProductPrice({route, navigation }) {

  const { itemid,companyname} = route.params; 

  const [productId, setProductId] = useState(itemid);
  const [description, setDescription] = useState('');
  const [currentStock,setCurrentStock] = useState(0);
  const [buyingPrice, setBuyingPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [olddescription, setOldDescription] = useState('');
  const [oldbuyingPrice, setOldBuyingPrice] = useState('');
  const [oldsellingPrice, setOldSellingPrice] = useState('');

  const productid = useRef(null);
  const descriptions = useRef(null);
  const buyingprice = useRef(null);
  const sellingprice = useRef(null);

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
            .collection('systemsmartkiosk/'+companyName+'/pricelist')
            .doc(productId)
            .get();
      
            if (!doc.exists){
              Alert.alert('ERROR Product data NOT found!')
            } else {
              let dataObj = doc.data();
              setProductId(dataObj.productid);   
              setOldDescription(dataObj.description);
              setCurrentStock(dataObj.currentstock);
              setOldBuyingPrice(dataObj.buyingprice);
              setOldSellingPrice(dataObj.sellingprice); 
              setImageUrl(dataObj.imageurl)

              setDescription(dataObj.description);
              setBuyingPrice(dataObj.buyingprice);
              setSellingPrice(dataObj.sellingprice); 
            
            }
     }
     getProductDetails();
  }, []);
  async function updatePriceList() {
   
    const db = firebase.firestore();
    const db2 = firebase.firestore();
    const db3 = firebase.firestore();
    const db4 = firebase.firestore();
    const db5 = firebase.firestore();
    const db6 = firebase.firestore();
    const db7 = firebase.firestore();

        let productidno = '';
        productidno = productId.toString();

        if (!productId) {         
          Alert.alert('Error','Please Enter a Product Id !',[{text: 'Ok',onPress: () => 
            productid.current.focus(),},],{ cancelable: false });           
          return;
        }

        if (!description) {
          Alert.alert('Error','Please Add Product Description !',[{text: 'Ok',onPress: () => 
            descriptions.current.focus(),},],{ cancelable: false }); 
                 return;
        }

        if (!buyingPrice) {
          Alert.alert('Error','Please Enter a Valid Buying Price !',[{text: 'Ok',onPress: () => 
            buyingprice.current.focus(),},],{ cancelable: false }); 
          return;
        }

        if (!sellingPrice) {
          Alert.alert('Error','Please Enter a Valid Selling Price !',[{text: 'Ok',onPress: () => 
            sellingprice.current.focus(),},],{ cancelable: false }); 
          return;
        }
           db.collection('systemsmartkiosk/'+companyName+'/pricelist')
             .doc(productidno)
            .set({
                  productid: productId,
                  description: description,
                  currentstock:currentStock,
                  buyingprice: buyingPrice,
                  sellingprice: sellingPrice,   
                 },{merge:true}); 

                 db2.collection('systemsmartkiosk/'+companyName+'/stocklist')
             .doc(productidno)
            .set({
                 productid: productId,
                 description: description,   
                 currentstock:currentStock,
                 buyingprice: buyingPrice,
                 sellingprice: sellingPrice,
                 stockbuyprice:(currentStock*buyingPrice),
                 stocksellprice:(currentStock*sellingPrice),
                 },{merge:true}); 

                 db3.collection('systemsmartkiosk/'+companyName+'/stocklist')
                .doc('stocktotal')
                .set({
                stockbuytotal: 0,
                stockselltotal: 0,
               },{merge:true});

               db4.collection('systemsmartkiosk/'+companyName+'/dailystocklist')
               .doc(productidno)
               .set({
               productid: productId,
               description: description,
               currentstock:currentStock,
               dailystock:0,
               buyingprice: buyingPrice,
              },{merge:true});

              db5.collection('systemsmartkiosk/'+companyName+'/dailystocklist')
              .doc('stocktotal')
              .set({
              dailystockbuytotal: 0,
              dailystockselltotal: 0,
             },{merge:true});

              db6.collection('systemsmartkiosk/'+companyName+'/dailysaleslist')
              .doc(productidno)
              .set({
              productid: productId,
              description: description,
              salesstock:0,
              buyingprice: buyingPrice,
              sellingprice: sellingPrice,  
             },{merge:true});

             db7.collection('systemsmartkiosk/'+companyName+'/dailysaleslist')
             .doc('salestotal')
             .set({
             dailysalesbuytotal: 0,
             dailysalesselltotal: 0,
            },{merge:true});
                 
        Alert.alert('Success','Product Record Updated!',[{text: 'Ok',
          onPress: () => navigation.goBack(),},{text: 'Continue',},],{ cancelable: false });
  }

  //handle image upload
  
    const handleSelectImage = async () => {
  
      // No permissions request is necessary for launching the image library
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All, allowsEditing: true, quality: 1,
      });
      //console.log(result);
  
      if (!result.canceled) {
        setImgUrl(result.assets[0].uri);
        setImageUrl(result.assets[0].uri);
        saveImage (result.assets[0].uri);
      }
    };
  
    const saveImage = async (imgUrl) => {
      
      setLoading(true);
  
      await ensureDirExists();
      const filename = productId + '.jpeg';
      const destination = imgDir + filename;
      setDest(destination);
      await FileSystem.copyAsync({ from: imgUrl, to: destination });
      console.log('path to file/image url', destination);
      uploadProfileImage(destination);
  
    };
  
    const ensureDirExists = async () => {
      const dirInfo = await FileSystem.getInfoAsync(imgDir);
     
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(imgDir, { intermediates: true });
      }
    };
  
    async function uploadProfileImage(destination) {
  
      try {
      const img = await fetch (destination);
      const bytes = await img.blob();
  
      const reference = storage().ref('imagessmartkiosk/'+companyName+'/'+productId+'.jpeg')
  
      //const pathToFile = destination;
            // uploads file
            await reference.put(bytes);
            const task = reference.put(bytes);
  
            task.on('state_changed', taskSnapshot => {
              console.log(`${taskSnapshot.bytesTransferred} transferred out of ${taskSnapshot.totalBytes}`);
            });
            
            task.then(() => {
              console.log('Image uploaded to the bucket!');
              setLoading(false);
              Alert.alert('Success','Product Image Uploaded!',[{text: 'Ok'},],{ cancelable: false }); 
            });
             
            const url = await storage().ref('imagessmartkiosk/'+companyName+'/'+productId+'.jpeg').getDownloadURL();
            console.log('the image is here',url)
            
            uploadImageUrl(url);
  
          } catch (error) {
            console.error(error);
          } finally {
           
          }
    }
  
    async function uploadImageUrl(url) {
      
      const db3 = firebase.firestore();
      db3.collection('systemsmartkiosk/'+companyName+'/pricelist')
      .doc(productId)
       .set({                   
             imageurl: url, 
             imageuploaded:true,             
            },{merge:true});  

      const db4 = firebase.firestore();
      db4.collection('systemsmartkiosk/'+companyName+'/stocklist')
      .doc(productId)
       .set({                   
             imageurl: url, 
             imageuploaded:true,             
            },{merge:true}); 

      const db5 = firebase.firestore();
      db5.collection('systemsmartkiosk/'+companyName+'/dailystocklist')
      .doc(productId)
       .set({                   
             imageurl: url, 
             imageuploaded:true,             
            },{merge:true}); 
      
      const db6 = firebase.firestore();
      db6.collection('systemsmartkiosk/'+companyName+'/dailysaleslist')
      .doc(productId)
       .set({                   
             imageurl: url, 
             imageuploaded:true,             
            },{merge:true}); 
              
    }

    if (loading) {
        return <Loading />;
      }
 
  return (    
    <View style={styles.container}>
     <ImageBackground source={image} style={styles.image}>
     <ScrollView>
     <View name='view' style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Update Product Details</Text>
    </View>
      <View style={styles.card}>
      <Text style={styles.titleText}>PRODUCT ID____: {productId}</Text>
      <Text style={styles.titleText}>DESCRIPTION___: {olddescription}</Text>     
      <Text style={styles.titleText}>BUYING PRICE__: {oldbuyingPrice}</Text>
      <Text style={styles.titleText}>SELLING PRICE_: {oldsellingPrice}</Text>
      </View>
    <View style={styles.cardn}> 
      <FormInputRef autoFocus={true} 
        ref={descriptions}
        onSubmitEditing= {() => {buyingprice.current.focus()}}
        labelName='Product Description'
        value={description}
        onChangeText={(setdescriptions) => setDescription(setdescriptions)}
      />
      <FormInputRef 
        ref={buyingprice}
        onSubmitEditing= {() => {sellingprice.current.focus()}}
        labelName='Buying Price in Ksh'
        value={buyingPrice}
        autoCapitalize='none'
        keyboardType='numeric'
        onChangeText={(setbuyingprice) => setBuyingPrice(setbuyingprice)}
      />
       <FormInputRef 
        ref={sellingprice}
        labelName='Selling Price in Ksh'
        value={sellingPrice}
        autoCapitalize='none'
        keyboardType='numeric'
        onChangeText={(setsellingprice) => setSellingPrice(setsellingprice)}
      />
      </View>
      <View style={styles.cardc}>       
          {imageUrl && (<Image source={{uri: imageUrl}} style={[{width: 100, height: 100, borderRadius: 10},styles.image]} />)} 
          <FormButton
              title='Update Image'
              modeValue='outlined'
              icon= 'image-search'
              labelStyle={styles.loginButtonLabel}
              onPress={handleSelectImage}
            />
            </View>
      <View style={styles.cardc}> 
      <FormButton
        title='Update All'
        icon='creation'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={updatePriceList}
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
    backgroundColor: 'rgba(54, 4, 94, 0.12)',      
    flex: 1,  
    alignItems: 'center',
    paddingBottom: 15,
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
    backgroundColor:  'rgba(53, 4, 94, 0.43)', 
    shadowColor: 'orange',
    elevation: 0,
    padding: 5,
    width: '99%',
    alignItems: 'center',
    marginTop: 1,
    
  },
  cardn: {    
    borderRadius: 2,
    backgroundColor: 'rgba(53, 4, 94, 0.43)', 
    shadowColor: 'white',   
    elevation: 0,
    padding: 10,
    width: '80%',
    alignItems: 'center',
    marginTop: 1,
    
  },
  card: {    
    borderRadius: 4,
    backgroundColor: 'rgba(53, 4, 94, 0.43)', 
    shadowColor: '#5b3a70',   
    shadowRadius: 5,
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