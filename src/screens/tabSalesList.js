import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { FlatList,Modal,Button, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';
import { Divider, List, Title, Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';
import { CameraType, CameraView, Camera } from 'expo-camera';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import Loading from '../components/loading.js';

//import { faCamera } from '@fortawesome/free-solid-svg-icons';
import FormInputRef from '../components/formInputref.js';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
import DeleteItem from '../functions/deleteItem.js';

export default function TabSalesList ({ navigation }) {

  const [productId, setProductId] = useState(0);
    const [description, setDescription] = useState('');
    const [currentStock,setCurrentStock] = useState(0);
    const [buyingPrice, setBuyingPrice] = useState('');
    const [sellingPrice, setSellingPrice] = useState('');
    const [imageUrl, setImageUrl] = useState ('')

    const [hasPermission, setHasPermission] = useState(null);
    const [scanned, setScanned] = useState(false);
    const [code, setCode] = useState("_______");

    const [transactionId, setTransactionId] = useState(null);
    const [transactionIdCurrent, setTransactionIdCurrent] = useState(null);
    const [paymentId, setPaymentId] = useState(0);
    const [totalPayment, setTotalPayment] = useState(0);
    const [salesTotal, setSalesTotal] = useState(0);    
    const [stockBuyTotal,setStockBuyTotal] = useState(0);
    const [stockSellTotal,setStockSellTotal] = useState(0);
    const [salesBuyTotal,setSalesBuyTotal] = useState(0);
    const [salesSellTotal,setSalesSellTotal] = useState(0);
    const [itemId, setItemId] = useState(0);
    const [clientName, setClientName] = useState('Cash');
  
  const image = require('../assets/background3.jpg');
  const [loading, setLoading] = useState(false);
  
  firebase.initializeApp(keys.firebaseConfig);
  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;

  const [data, setData] = useState ([]);
  const [tabData, setTabData] = useState ([]);
  const [companyName, setCompanyName] = useState ('');
  const [camera, setCamera] = useState(0);
  const isFocused = useIsFocused();
  const [newtabVisible, setNewtabVisible] = useState(false); 
  const [oldtabVisible, setOldtabVisible] = useState(false); 
  const [cashChange, setCashChange] = useState(false); 
  const [cashReceived, setCashReceived] = useState(0); 
  const [changeDue, setChangeDue] = useState(0); 
  const [balanceDue, setBalanceDue] = useState(0);  
  const [paymentRemarks, setPaymentRemarks] = useState(''); 
  const [paymentDue, setPaymentDue] = useState(true); 
   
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
                 console.log('company name tab sale',companyName) 
                                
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
        getSalesPayments()
        clientList();

  },[isFocused,oldtabVisible,salesTotal]);

    
  async function getSalesPayments(){

      let doc = await firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/sales')
      .doc('payments')
      .get();

      if (!doc.exists){
        Alert.alert('ERROR Payment data NOT found!')
      } else {

        let dataObj = doc.data();
        setPaymentId(dataObj.paymentid); 

        getPaymentsList();
      }
}

async function getPaymentsList(){

  let doc = await firebase
  .firestore()
  .collection('systemsmartkiosk/'+companyName+'/sales/payments/paymentslist')
  .doc('totalpayment')
  .get();

  if (!doc.exists){
    Alert.alert('ERROR PaymentList data NOT found!')
  } else {

    let dataObj = doc.data();
    setTotalPayment(dataObj.totalpayment); 
  
  }
}
  //Swipe Left and right
   
   const rightSwipeActions = () => {
     //InitiateStartStack();
     //Alert.alert('Swipe from right')
     return (
       <View
         style={{
           backgroundColor: 'rgba(165, 0, 49, 0.34)',
           justifyContent: 'center',
           alignItems: 'flex-end',
         }}
       >
       <TouchableOpacity  onPress={deleteItem}>
       <MaterialCommunityIcons name='delete-outline' color='red' size={25}
        style={{
          marginRight: 10, }}
       />
         <Text
           style={{
             color: 'red',
             paddingHorizontal: 0,
             fontWeight: '300',
             padding: 0,
             marginRight: 10,
           }}
         >
           Delete Item
         </Text>
         </TouchableOpacity>
       </View>
     )
   }

   function swipeFromLeftOpen() {       
   }

   function swipeFromRightOpen(itemid) {
   setItemId(itemid)
    console.log(itemid)
   }
   
   async function deleteItem () {
    
    const salestotaldelete = DeleteItem(companyName,transactionId,itemId);
    setSalesTotal(salestotaldelete.sales);
    setBalanceDue(salestotaldelete.balance);
   }

  //Search Function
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
      },[searchQuery,oldtabVisible]);

      async function clientList() {

        let doc =  firebase
        .firestore()
        .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
        .where('paymentdue', '==', true)
        .onSnapshot(querySnapshot => {
          const tabdata = [];
      
         querySnapshot.forEach(documentSnapshot => {
      
          tabdata.push({
              ...documentSnapshot.data(),
              key: documentSnapshot.id,
            });
          });    
          setTabData(tabdata);          
        });
      }

  async function createNewClient(){        
      
        setData([]);
        setSalesTotal(0);
        setChangeDue(0);
        setCamera(1);
    
          let doc = await firebase
          .firestore()
          .collection('systemsmartkiosk/'+companyName+'/sales')
          .doc('cashsales')
          .get();
    
          if (!doc.exists){
            Alert.alert('ERROR Client data NOT found!')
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

    await db.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
                          .doc(tx)
                          .set({
                          clientname:clientName,
                          transactionid: tx,
                          paymentdue:true, 
                          currentdate:currentdate,
                          currenttime:currenttime,                         
                         },{merge:true});
                         createNewTransactionTotals(tx); 
    }

   async function createNewTransactionTotals(tx) {

   let db = firebase.firestore();

   await db.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+tx)
                          .doc('totals')
                          .set({
                          
                          itemid:0,
                          salestotal: 0,
                          balancedue:0,
                          transactionid: tx, 
                          paymentdue:true,                          
                          currentdate:currentdate,
                          currenttime:currenttime,                        
                         },{merge:true});
                         updateTransaction(tx);    
                         setLoading(false);                  

    Alert.alert('Success','Sales Record Created!',[{text: 'Ok',},],{ cancelable: false });
  }


  async function updateTransaction(txid) {    

    const db2 = firebase.firestore();

    await db2.collection('systemsmartkiosk/'+companyName+'/sales')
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
        <Text style={styles.loginButtonLabel2}>Click Old/New tab</Text>
        <Text style={styles.loginButtonLabel2}>To Begin Scanning Items</Text>
        </View>}
         <TouchableOpacity style={styles.button2} onPress={()=> setNewtabVisible(true)} >
               <MaterialCommunityIcons name='creation' color='white' size={20}/>
            <Text style={styles.loginButtonLabel}>New Tab</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button2} onPress={()=>setOldtabVisible(true)} >
             <MaterialCommunityIcons name='file-document-multiple-outline' color='white' size={20}/>
            <Text style={styles.loginButtonLabel}>Old Tab</Text>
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
  
  const newTab = () =>{

   return (       
            <Modal  transparent={true}
                    visible={newtabVisible}
                    onRequestClose={() => setNewtabVisible(false)}>
              <View  style={{ backgroundColor: 'rgba(66, 21, 172, 0.46)', flex:1}}>
                    <View style={styles.tab}>
                        <FormInputRef autoFocus={true}              
                                      labelName='Clients Name'        
                                      value={clientName}
                         onChangeText={(setclientname) => setClientName(setclientname)}
                        />
                  <TouchableOpacity style={styles.button} onPress={()=> createRecord()} >
                       <MaterialCommunityIcons name='file-document-outline' color='white' size={20}/>
                       <Text style={styles.loginButtonLabel}>Create Record</Text>
                   </TouchableOpacity>                       
                  </View>
                </View>
            </Modal>        
    );
}

const oldTab =  () =>{

return (
    <Modal  transparent={true}
    visible={oldtabVisible}
    onRequestClose={() => setOldtabVisible(false)}>
   <View  style={{ backgroundColor: 'rgba(6, 20, 172, 0.52)', flex:1}}>
    <View style={styles.root}>
     <ImageBackground source={image} style={styles.image}>
    <View  style={{ backgroundColor: 'rgba(6, 83, 184, 0.23)', flex:1}}>    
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
            onPress={()=>fetchRecord(Notification.transactionid,Notification.clientname)}> 
            <View style={[styles.carda,{backgroundColor: 'rgba(6, 83, 184, 0)',padding:10}]}>
             <Text style={styles.namet}>TRANSACTION ID_: {Notification.transactionid}</Text> 
             <Text style={styles.name}>CLIENT NAME_____: {Notification.clientname}</Text>
             <Text style={styles.name}>BILL TOTAL_______: {Notification.salestotal}</Text> 
             <Text style={styles.name}>AMOUNT DUE_____: {Notification.balancedue}</Text> 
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

  const createRecord = () =>{
    setLoading(true);
    setNewtabVisible(false);    
    createNewClient();
  }

  const fetchRecord = (transactionid,clientname) =>{
    setOldtabVisible(false);
    setTransactionId(transactionid);
    fetchTab(transactionid,clientname);
  }

  async function fetchTab(transactionid, clientname) {
    setData([]);
    setClientName(clientname);
    setCamera(1);
  
    try {
      const querySnapshot = await firebase
        .firestore()
        .collection(`systemsmartkiosk/${companyName}/sales/cashsales/${transactionid}`)
        .where('sellingprice', '!=', null)
        .get();
  
      const items = querySnapshot.docs.map(documentSnapshot => ({
        ...documentSnapshot.data(),
        key: documentSnapshot.id,
      }));
  
      setData(items);
  
    } catch (error) {
      console.error('Error fetching tab:', error);
    }
  }
  
   //Continuation of  Handle Barcod Scanner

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

      const {
        productid,
        description,
        currentstock,
        buyingprice,
        imageurl,
        sellingprice,
      } = dataObjProduct;

      let itemid = (parseInt(dataObj.itemid)+1).toString();
      setItemId(itemid);
      let salestotal = dataObj.salestotal;
      let balancedue = dataObj.balancedue;
      let sales = ((salestotal*1)+(sellingprice*1));
      let balance = ((balancedue*1)+(sellingprice*1));
      setSalesTotal(sales);
      setBalanceDue(balance);   
     
        const db = firebase.firestore();
       
       await db.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
                              .doc(itemid)
                             .set({

                              itemid:itemid,
                              productid: productid,
                              description: description,
                              currentstock: currentstock,
                              buyingprice: buyingprice,
                              sellingprice: sellingprice,
                              imageurl: imageurl, 
                              salestotal:sales,                                                        
                              currentdate:currentdate,
                              currenttime:currenttime,

                             },{merge:true}); 

                             addTotalSales(itemid, sales, balance);
                             updateStock(dataObjProduct);
                             updateDailySales(dataObjProduct);

              }       

async function addTotalSales(itemid, sales,balance) {

        const db2 = firebase.firestore();
        const db4 = firebase.firestore();
        
     await db2.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
        .doc('totals')
        .set({

        salestotal:sales,
        balancedue:balance,
        transactionid: transactionId,
        itemid:itemid,
        clientname:clientName,                                  
        currentdate:currentdate,
        currenttime:currenttime,

    },{merge:true}); 
    
   await db4.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
                  .doc(transactionId)
                  .set({
                     salestotal:sales,
                     balancedue:balance,                                                    
                     currentdate:currentdate,
                     currenttime:currenttime,                        
                    },{merge:true});

       getSalesList();

Alert.alert('Success','Product Added to the List!',[{text: 'Ok',
  onPress: () =>resetScanner(),},],{ cancelable: false });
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
           
     await db.collection('systemsmartkiosk/'+companyName+'/stocklist')
                           .doc(productid)
                           .set({

                           productid: productid,                           
                           currentstock: currentstock,
                           buyingprice: buyingprice,
                           sellingprice: sellingprice, 
                           stockbuyprice:(currentstock*buyingprice),
                           stocksellprice:(currentstock*sellingprice),

                          },{merge:true});

        const db2 = firebase.firestore();
        
     await  db2.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
             .doc(productid)
            .set({
               currentstock:currentstock,
                 },{merge:true}); 
      
    }

    async function updateDailySales(dataObjProduct) {

      let productid = dataObjProduct.productid;
      let buyingprice = dataObjProduct.buyingprice;         
      let sellingprice = dataObjProduct.sellingprice;   
      let salesstock = 0;
          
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
           
       await db.collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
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
        setBalanceDue(dataObj.balancedue); 
      }
    }

    async function printPayment() {
      if (salesTotal){
        navigation.navigate('CashSaleReceipt',{transactionid:transactionId,companyname:companyName,clientname:clientName})
      }
      else{ Alert.alert('The Bill is Empty. Please Make a Sale First!')}
    }

    async function makePayment() {
      if (salesTotal) {
        setCashChange(true);
    
        let totalbuy = 0;
        let totalsell = 0;
    
        const snapshot = await firebase
          .firestore()
          .collection('systemsmartkiosk/' + companyName + '/stocklist')
          .where('productid', '!=', null)
          .get();
    
        snapshot.forEach(documentSnapshot => {
          totalbuy += documentSnapshot.data().stockbuyprice;
          totalsell += documentSnapshot.data().stocksellprice;
        });
    
        setStockBuyTotal(totalbuy);
        setStockSellTotal(totalsell);
    
        await updateStockTotals(totalbuy, totalsell);
      } else {
        Alert.alert('The Bill is Empty. Please Make a Sale First!');
      }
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

        getDailySalesTotal();  
        }

    async function getDailySalesTotal() {
          let dailysalesbuy = 0;
          let dailysalessell = 0;
        
          const snapshot = await firebase
            .firestore()
            .collection(
              'systemsmartkiosk/' + companyName + '/dailysaleslist/' + yearmonth + '/' + today
            )
            .where('salesstock', '!=', 0)
            .get();
        
          snapshot.forEach(documentSnapshot => {
            dailysalesbuy += documentSnapshot.data().salesbuyprice;
            dailysalessell += documentSnapshot.data().salessellprice;
          });
        
          setSalesBuyTotal(dailysalesbuy);
          setSalesSellTotal(dailysalessell);
        
          await updateDailySalesTotal(dailysalesbuy, dailysalessell);
        }
        
      async function updateDailySalesTotal(dailysalesbuytotal,dailysalesselltotal) {
        const db2 = firebase.firestore();

      await db2.collection('systemsmartkiosk/'+companyName+'/dailysaleslist/'+yearmonth+'/'+today)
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

  // Cash Change Return
    const CashChange = () =>{

    return (       
             <Modal  transparent={true}
                     visible={cashChange}
                     onRequestClose={() => onRequestClose()}>
               <View  style={{ backgroundColor: 'rgba(66, 21, 172, 0.46)', flex:1}}>
                     <View style={styles.tab}>
                         <FormInputRef autoFocus={true}              
                                       labelName='Cash Received'
                                       keyboardType='numeric'       
                                       //value={clientName}
                          onChangeText={(setcashreceived) => CalculateChangeDue(setcashreceived)}
                         />
                       <Text style={styles.loginButtonLabel3}>AMOUNT DUE: {balanceDue}</Text>
                       <Text style={styles.loginButtonLabel3}>CHANGE_: {changeDue}</Text>
                   <TouchableOpacity style={styles.button} onPress={()=> acceptTransaction()} >
                        <MaterialCommunityIcons name='cash' color='white' size={20}/>
                        <Text style={styles.loginButtonLabel}>Accept </Text>
                    </TouchableOpacity>                       
                   </View>
                 </View>
             </Modal>        
     );
 }

 const onRequestClose = () =>{
  setCashChange(false);
  setChangeDue(0);
 }

 const acceptTransaction = async () =>{
 
  if(!cashReceived){
    Alert.alert('Please Enter a Valid Amount!');
      return null;
  }

  setLoading(true);

  let balancedue = 0, cashreceived = 0, paymentremarks = '', paymentdue = true;

  setCashChange(false);
  setChangeDue(0);

  if(salesTotal>cashReceived){ 
    cashreceived = cashReceived;   
    setBalanceDue(balanceDue-cashReceived);
    balancedue = balanceDue-cashReceived;
    setPaymentRemarks('Partial Payment');
    paymentremarks = 'Partial Payment';
    setPaymentDue(true);
    paymentdue = true;
    if((balanceDue-cashReceived)<=0){
      setPaymentDue(false);
      paymentdue = false;
    }
  }
  if(cashReceived>=salesTotal){
    setCashReceived(salesTotal);
    cashreceived = salesTotal;
    setBalanceDue(0);
    balancedue = 0;
    setPaymentRemarks('Full Payment');
    paymentremarks = 'Full Payment';
    setPaymentDue(false);
    paymentdue = false;
  }

  let paymentid = (paymentId+1).toString();
  let totalpayment = totalPayment + cashReceived;

  const db = firebase.firestore();
        
  await db.collection('systemsmartkiosk/'+companyName+'/sales/payments/paymentslist')
       .doc(paymentid)
        .set({

        paymentid:paymentid,
        transactionid:transactionId,
        transactiontotal:salesTotal,
        clientname:clientName,
        paymentmethod:'Cash',
        paymentremarks:paymentremarks,
        paymentdue:paymentdue,
        paymentreceived: cashreceived,
        paymentbalance:(balanceDue-cashReceived),                                 
        currentdate:currentdate,
        currenttime:currenttime,

    },{merge:true}); 

    const db2 = firebase.firestore();
        
   await db2.collection('systemsmartkiosk/'+companyName+'/sales/payments/paymentslist')
    .doc('totalpayment')
     .set({

     paymentid:paymentid,
     totalpayment: totalpayment,                                 
     currentdate:currentdate,
     currenttime:currenttime,

 },{merge:true}); 

  const db3 = firebase.firestore();
  await db3.collection('systemsmartkiosk/'+companyName+'/sales')
        .doc('payments')
         .set({                   
            paymentid: parseInt(paymentid),              
           },{merge:true});  

        const db4 = firebase.firestore();
      await db4.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
                          .doc(transactionId)
                          .set({
                          transactionid: transactionId,
                          paymentdue:paymentdue,
                          balancedue:(balanceDue-cashReceived),                                                      
                          currentdate:currentdate,
                          currenttime:currenttime,                        
                         },{merge:true});

          const db5 = firebase.firestore();
        await db5.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
                          .doc('totals')
                          .set({
                          paymentdue:paymentdue,  
                          balancedue:(balanceDue-cashReceived),                            
                          currentdate:currentdate,
                          currenttime:currenttime,                        
                         },{merge:true});

                         setLoading(false);
                        
      Alert.alert('Success','Payment Updated!',[{text: 'Ok',
        onPress: () => resetTabSales(),}], { cancelable: false });
    // More to Follow
 
}

const resetTabSales = () =>{

  setData([]);
  setSalesTotal(0);
  setCashReceived(0);
  setChangeDue(0);
  setCamera(0);
  setClientName(null);
  setTransactionId(null);

}

const CalculateChangeDue = (setcashreceived) =>{
  
  setCashReceived(setcashreceived*1);
  
  if(balanceDue>setcashreceived){
    setChangeDue(0);
   
  }
  if(setcashreceived>=balanceDue){
    setChangeDue(setcashreceived-balanceDue);
    
  }
}

// loading component

if (loading) {
  return <Loading />;
}

 //Main Return

      return (
    <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}>    
      <View style={styles.container1}>        
      <View style={styles.cardt}>
      <Text style={styles.titleText1}>Client_Id: {transactionId} Name: {clientName}</Text>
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
            onPress={printPayment}>
               <MaterialCommunityIcons name='printer' color='white' size={16}/>
            <Text style={styles.loginButtonLabel}>Print</Text>
          </TouchableOpacity>
      </View>:<View></View>  }
      {camera? <View style={styles.card1t}>
      <Text style={styles.titleText1}>Total_Ksh: {salesTotal}  Amount Due: {balanceDue}</Text>      
      </View>:<View></View> }   
      {newTab()} 
      {oldTab()} 
      {CashChange()}
    <FlatList 
      style={styles.root}
      data={data}
      keyExtractor={item => item.itemid}
      renderItem={item => {   

        const Notification = item.item
          
        return (  
          <Swipeable
    dragOffsetFromLeftEdge={0}
    renderRightActions={rightSwipeActions}
    onSwipeableOpen={(direction) => {
      console.log(direction) // "left" | "right"
      direction === 'left' ? swipeFromLeftOpen(Notification.itemid) : swipeFromRightOpen(Notification.itemid)
    }}>        
          <View style={styles.cardp}> 
           <View  style={{ flexDirection: 'row'}}  >
          <View style={styles.card}> 
          <Image source={{uri: Notification.imageurl}} style={{resizeMode:'cover',width: 60, height: 100, borderRadius: 5,}} />              
           </View>  
            <View style={styles.carda}>
            <Text style={styles.namet}>ITEM NO_______: {Notification.itemid}</Text> 
             <Text style={styles.namet}>PRODUCT ID___: {Notification.productid}</Text> 
             <Text style={styles.name}>DESCRIPTION__: {Notification.description}</Text>              
            <Text style={styles.name}>PRICE_@_KSH_: {Notification.sellingprice}</Text>
            </View>    
     </View>     
   </View>
   </Swipeable>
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
      shadowColor: '#f7f9fb',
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
      marginBottom: 1,
      fontWeight:'400',
      padding: 1,  
      color:'white',
       
    },
    name: {
      fontSize: 16,
      marginBottom: 1, 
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
      backgroundColor:  'rgba(0, 149, 248, 0.58)', 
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
      marginTop: 2,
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
    shadowRadius: 5,
    elevation: 0,
    padding: 0,
    marginTop: 1,
    marginLeft: 1,
    width: '99%',
    alignItems: 'center',
  },
  card2: {
    backgroundColor:  'rgba(0, 149, 248, 0.58)', 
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
    backgroundColor:  'rgba(0, 149, 248, 0.58)', 
    shadowColor: '#ff9800',
    elevation: 0,
    padding: 5,
    marginTop: 1,
    width: '99%',
    alignItems: 'center',    
  },
  cameraContainer: {
    width: '100%',    
    aspectRatio: 5,
    overflow: 'hidden',
    borderRadius: 1,
    marginBottom: 2,
    flexDirection: 'row',   
  },
  camera: {
    flex: 1,
  },
  button: {
    backgroundColor:'rgba(0, 149, 248, 0.78)', 
    borderRadius: 25,
    padding: 8,
    marginTop: 2,    
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 5,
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
    loginButtonLabel3: {
    fontSize: 18,
    color:'gold',
    alignItems: 'center',
    marginTop: 2,
  },
  button2: {
    backgroundColor: 'rgba(0, 149, 248, 0.88)', 
    borderRadius: 35,
    padding: 5,
    height:'50%',
    marginTop: 2,    
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 5,
  },
  Label2: {
    backgroundColor: 'rgba(0, 149, 248, 0.0)', 
    borderRadius: 1,
    elevation:0,    
    marginTop: 5,   
    alignItems: 'center',       
    padding: 5,
    flex:1,        
  },
  tab:{ 
    backgroundColor: 'rgba(18, 155, 219, 0.74)', 
    padding: 10,
    borderRadius: 5,
    margin: 5, 
    marginTop: 280,       
    alignItems: 'center',
    flexDirection: 'column',
  },
  });