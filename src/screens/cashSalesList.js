import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';
import { Divider, List, Title, Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';
import { CameraType, CameraView, Camera } from 'expo-camera';

//import { faCamera } from '@fortawesome/free-solid-svg-icons';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
export default function CashSalesList ({ navigation }) {

  const [productId, setProductId] = useState(0);
    const [description, setDescription] = useState('');
    const [currentStock,setCurrentStock] = useState(0);
    const [buyingPrice, setBuyingPrice] = useState('');
    const [sellingPrice, setSellingPrice] = useState('');
    const [imageUrl, setImageUrl] = useState ('')

    const [hasPermission, setHasPermission] = useState(null);
    const [scanned, setScanned] = useState(false);
    const [code, setCode] = useState("_______");

    const [transactionId, setTransactionId] = useState(null)
    const [transactionIdCurrent, setTransactionIdCurrent] = useState(null)
    const [salesTotal, setSalesTotal] = useState(0);    
    const [stockBuyTotal,setStockBuyTotal] = useState(0);
    const [stockSellTotal,setStockSellTotal] = useState(0);
    const [salesBuyTotal,setSalesBuyTotal] = useState(0);
    const [salesSellTotal,setSalesSellTotal] = useState(0);
    const [itemId, setItemId] = useState(0);
    const [clientName, setClientName] = useState(null);
  
  const image = require('../assets/background3.jpg');
  firebase.initializeApp(keys.firebaseConfig);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  const [data, setData] = useState ([]);
  const [companyName, setCompanyName] = useState ('');
  const [camera, setCamera] = useState(0);
  const isFocused = useIsFocused();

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

     (async () => {
          const { status } = await Camera.requestCameraPermissionsAsync();
          setHasPermission(status === 'granted');
        })();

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

        getSalesList();
        getTotalSale();
    
  },[isFocused]);

  async function createNewClient(){
        
        setData([]);
        setSalesTotal(0);
        setCamera(1);

    firebase.initializeApp(keys.firebaseConfig);
    
          let doc = await firebase
          .firestore()
          .collection('systemsmartkiosk/'+companyName+'/sales')
          .doc('cashsales')
          .get();
    
          if (!doc.exists){
            Alert.alert('ERROR Product data NOT found!')
          } else {

            let dataObj = doc.data();
            setTransactionIdCurrent(dataObj.transactionid); 
            createSalesList(dataObj.transactionid); 

            console.log('transaction id',dataObj.transactionid )
          
          }
   }

   async function createSalesList(txid) {

    let tx = (parseInt(txid)+1).toString();
    setTransactionId(tx);

   let db = firebase.firestore();

    db.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
                          .doc(tx)
                          .set({
                          clientname:clientName,
                          transactionid: tx, 
                          currentdate:currentdate,
                          currenttime:currenttime,                         
                         },{merge:true});
                         createNewSalesList(tx); 
  }

   async function createNewSalesList(tx) {

   let db = firebase.firestore();

    db.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+tx)
                          .doc('totals')
                          .set({
                          
                          itemid:0,
                          salestotal: 0,
                          transactionid: tx, 
                          currentdate:currentdate,
                          currenttime:currenttime,                         
                         },{merge:true});
                         updateTransaction(tx);                      

    Alert.alert('Success','Sales Record Created!',[{text: 'Ok',},],{ cancelable: false });
  }


  async function updateTransaction(txid) {

    const db2 = firebase.firestore();

     db2.collection('systemsmartkiosk/'+companyName+'/sales')
        .doc('cashsales')
        .set({
               transactionid: txid,
             },{merge:true});     
    
  }

// Handle QR code Scanner

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    setCode(data);
    getProductDetails(data);
    //setProductId(data);
    alert(`Bar code with type ${type} and data ${data} has been scanned!`);
  };

    const resetScanner =() => {
      setScanned(false);
      setCode('Ready to Scan');
      
    }
  const renderCamera = () => {
    return (
      <View style={styles.cameraContainer}>
       {camera? <CameraView  
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{barcodeTypes: ["qr", "pdf417","ean13","code128","code39",
          "upc_a","upc_e","ean8","itf14","aztec","codabar","datamatrix","code93",],}}
          style={styles.camera}/>: 
        <View style={styles.Label2}>
        <Text style={styles.loginButtonLabel2}>Click New Client to Initiate the Camera</Text>
        <Text style={styles.loginButtonLabel2}>And Begin Scanning Items</Text>
        </View>}
         <TouchableOpacity style={styles.button2} onPress={createNewClient} >
               <MaterialCommunityIcons name='human' color='white' size={20}/>
            <Text style={styles.loginButtonLabel}>New Client</Text>
          </TouchableOpacity>
      </View>
    );
  };

  if (hasPermission === null) {
    return <View />;
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.titleText1}>Camera permission not granted</Text>
      </View>
    );
  }
  

    async function getProductDetails(productid){

      console.log('data scanned', productid)
      firebase.initializeApp(keys.firebaseConfig);
      
            let doc = await firebase
            .firestore()
            .collection('systemsmartkiosk/'+companyName+'/pricelist')
            .doc(productid)
            .get();
      
            if (!doc.exists){
              Alert.alert('ERROR Product Record NOT found!')
            } else {
              let dataObj = doc.data();
              setProductId(dataObj.productid);   
              setDescription(dataObj.description);
              setCurrentStock(dataObj.currentstock);
              setBuyingPrice(dataObj.buyingprice);
              setSellingPrice(dataObj.sellingprice); 
              setImageUrl(dataObj.imageurl)
              console.log('product details',dataObj)

              getSalesTotal(dataObj);           
          }
     }

    
    async function getSalesTotal(dataObjProduct) {

      let doc2 = await firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
      .doc('totals')
      .get();

      if (!doc2.exists){
        Alert.alert('ERROR Sales Record NOT found!')
      } else {
        
        let dataObj = doc2.data();
        setSalesTotal(dataObj.salestotal); 
        //setItemId(dataObj.itemid);  
        console.log('sales total',dataObj.salestotal, 'item id', dataObj.itemid ,'dataob',dataObjProduct)

        addSalesList(dataObjProduct,dataObj);
      }      
    }

     async function addSalesList(dataObjProduct,dataObj) {

      let itemid = (parseInt(dataObj.itemid)+1).toString();
      setItemId(itemid);
      let salestotal = dataObj.salestotal;
      let sales = ((salestotal*1)+(sellingprice*1));
      setSalesTotal(sales)
      
      let productid = dataObjProduct.productid;
      let description = dataObjProduct.description;
      let currentstock = dataObjProduct.currentstock;
      let buyingprice = dataObjProduct.buyingprice;
      let imageurl = dataObjProduct.imageurl;
      let sellingprice = dataObjProduct.sellingprice;      
     
        const db = firebase.firestore();
       
         db.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
                              .doc(itemid)
                             .set({
                              itemid:itemid,
                              clientid:clientName,
                              productid: productid,
                              description: description,
                              currentstock: currentstock,
                              buyingprice: buyingprice,
                              sellingprice: sellingprice,
                              imageurl: imageurl, 
                              salestotal:((salestotal*1)+(sellingprice*1)),
                              currentdate:currentdate,
                              currenttime:currenttime, 
                             },{merge:true}); 

                             addTotalSales(itemid, salestotal,sellingprice);
                             updateStock(dataObjProduct);
                             updateDailySales(dataObjProduct);

              }       

async function addTotalSales(itemid, salestotal,sellingprice) {

        const db2 = firebase.firestore();
        
       db2.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
        .doc('totals')
        .set({

        salestotal:((salestotal*1)+(sellingprice*1)),
        transactionid: transactionId,
        itemid:itemid,
        clientname:clientName,
        currentdate:currentdate,
        currenttime:currenttime, 

    },{merge:true}); 

       getSalesList();

Alert.alert('Success','Product Added to the List!',[{text: 'Ok',},],{ cancelable: false });
}

 async function updateStock(dataObjProduct) {

      let productid = dataObjProduct.productid;
      let buyingprice = dataObjProduct.buyingprice;         
      let sellingprice = dataObjProduct.sellingprice;   
      let currentstock = 0;

      firebase.initializeApp(keys.firebaseConfig);
          
      let doc = await firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/stocklist')
      .doc(productid)
      .get();

      if (!doc.exists){
        Alert.alert('ERROR Stock Record NOT found!')
      } else {
        let dataObj = doc.data();
        currentstock = dataObj.currentstock-1;         
    }
         
      const db = firebase.firestore();
           
      db.collection('systemsmartkiosk/'+companyName+'/stocklist')
                           .doc(productid)
                           .set({

                           productid: productid,                           
                           currentstock: currentstock,
                           buyingprice: buyingprice,
                           sellingprice: sellingprice, 
                           stockbuyprice:(currentstock*buyingprice),
                           stocksellprice:(currentstock*sellingprice),

                          },{merge:true});
      
    }

    async function updateDailySales(dataObjProduct) {

      let productid = dataObjProduct.productid;
      let buyingprice = dataObjProduct.buyingprice;         
      let sellingprice = dataObjProduct.sellingprice;   
      let salesstock = 0;

      firebase.initializeApp(keys.firebaseConfig);
          
      let doc = await firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
      .doc(productid)
      .get();

      if (!doc.exists){
        Alert.alert('ERROR Daily Sales Record NOT found!')
      } else {
        let dataObj = doc.data();
        salesstock = dataObj.salesstock+1;         
    }
         
      const db = firebase.firestore();
           
      db.collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
                           .doc(productid)
                           .set({

                           productid: productid,                           
                           salesstock: salesstock,
                           buyingprice: buyingprice,
                           sellingprice: sellingprice, 
                           salesbuyprice:(salesstock*buyingprice),
                           salessellprice:(salesstock*sellingprice),
                           currentdate:currentdate,
                           currenttime:currenttime, 

                          },{merge:true});
   
    }
async function getSalesList(){
      
        let doc =  firebase
        .firestore()
        .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
        .where('sellingprice', '!=', null)
        .onSnapshot(querySnapshot => {
          const users = [];
    
         querySnapshot.forEach(documentSnapshot => {

         //setSalesTotal(documentSnapshot.data().salestotal) 
    
          users.push({
              ...documentSnapshot.data(),
              key: documentSnapshot.id,
            });
          });    
          setData(users); 
          getTotalSale();         
        });
      }

      async function getTotalSale() {
        let doc2 = await firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
      .doc('totals')
      .get();

      if (!doc2.exists){
       // Alert.alert('ERROR Sales Record NOT found!')
      } else {        
        let dataObj = doc2.data();
        setSalesTotal(dataObj.salestotal);         
      }
    }

   async function makePayment() {
       
         let totalbuy =0, totalsell = 0;
   
         let doc =  firebase
           .firestore()
           .collection('systemsmartkiosk/' + companyName + '/stocklist')
           .where('productid', '!=', null)
           .onSnapshot(async querySnapshot => {
   
             querySnapshot.forEach(documentSnapshot => {
   
               totalbuy = totalbuy + (documentSnapshot.data().stockbuyprice);
               totalsell = totalsell + (documentSnapshot.data().stocksellprice);
              
               setStockBuyTotal(totalbuy);
               setStockSellTotal(totalsell);
    
             });
            await updateStockTotals(totalbuy,totalsell)
           });
         }
   
           async function updateStockTotals(totalbuy,totalsell) {
             const db1 = firebase.firestore();
              
               await db1.collection('systemsmartkiosk/'+companyName+'/stocklist')
                              .doc('stocktotal')
                              .set({      
                           stockbuytotal:totalbuy,
                           stockselltotal:totalsell,                                                  
                           currentdate:currentdate,
                           currenttime:currenttime,     
                             },{merge:true});
                console.log('stock',stockBuyTotal,stockSellTotal);
   
          await getDailySalesTotal();  
           }
     async function getDailySalesTotal() {
   
         let dailysalesbuy = 0, dailysalessell = 0;
   
         let doc2 =  firebase
         .firestore()
         .collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
         .where('salesstock', '!=', 0)
         .onSnapshot(async querySnapshot => {
   
           querySnapshot.forEach(documentSnapshot => {
   
             dailysalesbuy = dailysalesbuy + (documentSnapshot.data().salesbuyprice);
             dailysalessell = dailysalessell + (documentSnapshot.data().salessellprice);
   
             setSalesBuyTotal(dailysalesbuy);
             setSalesSellTotal(dailysalessell);
   
           });
         await  updateDailySalesTotal(dailysalesbuy,dailysalessell);
         });
       }
   
         async function updateDailySalesTotal(dailysalesbuytotal,dailysalesselltotal) {
           const db2 = firebase.firestore();
   
         await  db2.collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
           .doc('salestotal')
           .set({      
                 dailysalesbuytotal:dailysalesbuytotal,
                 dailysalesselltotal:dailysalesselltotal,                                         
                 currentdate:currentdate,
                 currenttime:currenttime,     
          },{merge:true});
   
       console.log('dailysale',salesBuyTotal,salesSellTotal)
   
       //navigation.navigate('CashSaleReport',{transactionid:transactionId,companyname:companyName});
   
     }
  return (
    <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}> 
      <View style={styles.container1}>           
      <View style={styles.cardt}>
      <Text style={styles.titleText1}>Client_Id: {transactionId} </Text>
    </View>  
     <View style={styles.card2}>
          {renderCamera()}          
          </View>
          {camera?<View style={styles.card1}>       
          <TouchableOpacity style={styles.button} 
            onPress={()=>navigation.navigate('AddItemPriceList',{transactionid:transactionId,companyname:companyName,clientname:clientName})}>
               <MaterialCommunityIcons name='search-web' color='white' size={16}/>
            <Text style={styles.loginButtonLabel}>Search</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={resetScanner} >
               <MaterialCommunityIcons name='camera' color='white' size={16}/>
            <Text style={styles.loginButtonLabel}>Scan</Text>
          </TouchableOpacity>
          <Text style={styles.loginButtonLabel}>{code}</Text>
          <TouchableOpacity style={styles.button} 
            onPress={()=> makePayment()}>
               <MaterialCommunityIcons name='cash-register' color='white' size={16}/>
            <Text style={styles.loginButtonLabel}>Pay</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} 
                      onPress={()=> navigation.navigate('CashSaleReceipt',{transactionid:transactionId,companyname:companyName,clientname:clientName})}>
                         <MaterialCommunityIcons name='printer' color='white' size={16}/>
                      <Text style={styles.loginButtonLabel}>Print</Text>
                    </TouchableOpacity>
      </View>:<View></View>  }
      {camera? <View style={styles.card1t}>
      <Text style={styles.titleText1}>Total_Ksh:{salesTotal}</Text>      
      </View>:<View></View> }    
    <FlatList 
      style={styles.root}
      data={data}
      keyExtractor={item => item.itemid}
      renderItem={item => {   

        const Notification = item.item
          
        return (          
          <View style={styles.cardp}> 
           <TouchableOpacity  style={{ flexDirection: 'row'}}
            onPress={()=>navigation.navigate('UpdateProductPrice',{itemid:Notification.productid,companyname:companyName})}
            >
          <View style={styles.card}> 
          <Image source={{uri: Notification.imageurl}} style={{resizeMode:'cover',width: 60, height: 100, borderRadius: 5,}} />              
           </View>  
            <View style={styles.carda}>
            <Text style={styles.namet}>ITEM NO_______: {Notification.itemid}</Text> 
             <Text style={styles.namet}>PRODUCT ID___: {Notification.productid}</Text> 
             <Text style={styles.name}>DESCRIPTION__: {Notification.description}</Text>              
            <Text style={styles.name}>PRICE_@_KSH_: {Notification.sellingprice}</Text>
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
    titleText1: {
      fontSize: 18,
      marginBottom: 2,
      color:'white',
      fontWeight:'200',
    },
    cardt: {    
      borderRadius: 4,
      backgroundColor: 'rgba(0, 149, 248, 0.58)', 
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
    backgroundColor: 'rgba(0, 149, 248, 0.58)', 
    shadowColor: '#5b3a70',
    elevation: 0,
    padding: 0,
    marginTop: 1,    
    marginLeft: 1,
    width: '99%',
    alignItems: 'center',
  },
  card2: {
    backgroundColor: 'rgba(0, 149, 248, 0.58)', 
    borderRadius: 4,
    elevation:0,    
    marginTop: 1,
    width: '99%',
    alignItems: 'flex-start',       
    paddingLeft: 10,
    paddingRight: 5,
    paddingVertical: 0,
  },
  card1: {    
    borderRadius: 4,
    backgroundColor: 'rgba(0, 149, 248, 0.58)', 
    shadowColor: '#ff9800',
    elevation: 0,
    padding: 5,
    marginTop: 1,
    width: '99%',
    alignItems: 'center',
    flexDirection: 'row',
  },
  card1t: {    
    borderRadius: 4,
    backgroundColor: 'rgba(0, 149, 248, 0.58)', 
    shadowColor: '#ff9800',
    elevation: 0,
    padding: 5,
    marginTop: 1,
    width: '99%',
    alignItems: 'center',
    //flexDirection: 'row',
  },
  cameraContainer: {
    width: '100%',    
    aspectRatio: 4,
    overflow: 'hidden',
    borderRadius: 1,
    marginBottom: 2,
    flexDirection: 'row',   
  },
  camera: {
    flex: 1,
  },
  button: {
    backgroundColor: 'rgba(0, 149, 248, 0.78)', 
    borderRadius: 25,
    padding: 8,
    marginTop: 2,    
    alignItems: 'center',
    flexDirection: 'row',
    marginHorizontal: 5,
  },
  loginButtonLabel: {
    fontSize: 12,
    color:'white'
  },
  loginButtonLabel2: {
    fontSize: 16,
    color:'gold',
    alignItems: 'center',
  },
  button2: {
    backgroundColor: 'rgba(0, 149, 248, 0.88)', 
    borderRadius: 35,
    padding: 5,
    height:'50%',
    marginTop: 2,    
    alignItems: 'center',
    flexDirection: 'row',
    marginHorizontal: 10,
  },
  Label2: {
    backgroundColor: 'rgba(0, 149, 248, 0.0)', 
    borderRadius: 1,
    elevation:0,    
    marginTop: 5,   
    alignItems: 'center',       
    padding: 5,
        
  },
  });