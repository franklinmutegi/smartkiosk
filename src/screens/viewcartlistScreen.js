import { useIsFocused } from '@react-navigation/native';
import React, { useContext,useEffect, useState } from 'react';
import { FlatList,Modal,Button, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';
import { Divider, List, Title, Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';
import { CameraType, CameraView, Camera } from 'expo-camera';

//import { faCamera } from '@fortawesome/free-solid-svg-icons';
import FormInputRef from '../components/formInputref.js';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys.js';
import { auth, app } from '../firebase/index.js';
import { AuthContext } from '../context/authProvider';
import Loading from '../components/loading.js';

export default function ViewCartList ({ route,navigation }) {

    const {transactionid,companyname} = route.params;

    const [transactionId, setTransactionId] = useState(transactionid)
    const [transactionBusinessId, setTransactionBusinessId] = useState(0)
    const [salesTotal, setSalesTotal] = useState(0);   
    const [itemId, setItemId] = useState(0);  
    const [clientName, setClientName] = useState(null);
  
  const image = require('../assets/background3.jpg');
  firebase.initializeApp(keys.firebaseConfig);  
  const [loading, setLoading] = useState(false);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;  
  const { user,setUser } = useContext(AuthContext);
  const [data, setData] = useState ([]);
  const [cartData, setCartData] = useState ([]);
  const [companyName, setCompanyName] = useState (companyname);
  const isFocused = useIsFocused();
   const [cartListVisible, setCartListVisible] = useState(false); 
   
  const [filteredData, setFilteredData] = useState([]);
  const onChangeSearch = query => setSearchQuery(query);
  const [searchQuery, setSearchQuery] = useState('');
  const userstring = user.id.toString();
  const [number, setNumber] = useState(1);
  let i = 0;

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
  
  if (loading) {
    return <Loading />;
  }
  
  useEffect(() => {

    async function getCartTransactionid(){
    
      if (transactionId){

         firebase.initializeApp(keys.firebaseConfig);

            let doc2 = await firebase
                      .firestore()
                      .collection('systemsmartkiosk/'+userstring+'/sales/online/'+transactionId)
                      .doc('totals')
                      .get();
                
                      if (!doc2.exists){
                        Alert.alert('ERROR CartList data NOT found!')
                      } else {
                        let dataObj = doc2.data();
                        setTransactionId(dataObj.transactionid);  
                        getCartTotal(dataObj.transactionid) 
                        cartList(dataObj.transactionid);
                      }
                    }
        }
        getCartTransactionid();
           async function getCartLists(){
              
              let doc =  firebase
              .firestore()
              .collection('systemsmartkiosk/'+userstring+'/sales/online/cartlist')
              .onSnapshot(querySnapshot => {
                const items = [];
          
                querySnapshot.forEach(documentSnapshot => {
                  items.push({
                    ...documentSnapshot.data(),
                    key: documentSnapshot.id,
                  });
                });
          
                setCartData(items);
                setFilteredData(items);       
              
              });
            }
            getCartLists();
    },[isFocused,transactionId]);

  useEffect(() => {
      const searchFilterFunction = (text) => {
          if(text){  
            
            console.log('text',text) 
              const newData = cartData.filter(item => {        
                
                if(item.companyname){ 
                 const itemData = item.companyname ? item.companyname.toUpperCase() : ''.toUpperCase();
                  const textData = text.toUpperCase();
                  console.log('item first name',item.companyname)
                  return itemData.indexOf(textData) > -1;
                }
              })
              setFilteredData(newData);
              //console.log('filtered data',filteredData)        
          } else {
              setFilteredData(cartData);
             // console.log('no data',filteredData)
          }
      }
      
      searchFilterFunction(searchQuery)
      },[searchQuery]);

      async function cartList(transactionid) {

        let doc =  firebase
        .firestore()
        .collection('systemsmartkiosk/'+userstring+'/sales/online/'+transactionid)
        .where('productid', '!=', null)
        .onSnapshot(querySnapshot => {
          const data = [];
      
         querySnapshot.forEach(documentSnapshot => {
      
          data.push({
              ...documentSnapshot.data(),
              key: documentSnapshot.id,
            });
          });    
          setData(data);          
        });
      }
    
      async function getCartTotal(transactionid){
    
        firebase.initializeApp(keys.firebaseConfig);

           let doc2 = await firebase
                     .firestore()
                     .collection('systemsmartkiosk/'+userstring+'/sales/online/'+transactionid)
                     .doc('totals')
                     .get();
               
                     if (!doc2.exists){
                       Alert.alert('ERROR Cart data NOT found!')
                     } else {
                       let dataObj = doc2.data();
                       setSalesTotal(dataObj.salestotal); 
                       setItemId(dataObj.itemid);
                       setCompanyName(dataObj.companyname); 
                          
                     }
       }

       // Create new client Business Side

    async function checkOut(){
       
      
           firebase.initializeApp(keys.firebaseConfig);
           
                 let doc = await firebase
                 .firestore()
                 .collection('systemsmartkiosk/'+companyName+'/sales')
                 .doc('onlinesales')
                 .get();
           
                 if (!doc.exists){
                   Alert.alert('ERROR Client data NOT found!')
                 } else {
       
                   let dataObj = doc.data(); 
                   createSalesList(dataObj.transactionid); 
       
                   console.log('transaction business id',dataObj.transactionid )
                 
                 }
          }
       
     async function createSalesList(txid) {
       
           let tx = (parseInt(txid)+1).toString();
           setTransactionBusinessId(tx);
       
          let db = firebase.firestore(); 
       
                 db.collection('systemsmartkiosk/'+companyName+'/sales/onlinesales/saleslist')
                                 .doc(tx)
                                 .set({
                                 clientname:currentUser.displayName,
                                 cartid:transactionid,
                                 transactionid: tx,
                                 currentdate:currentdate,
                                 currenttime:currenttime,                         
                                },{merge:true});
                                createNewSalesTotal(tx); 
           }
       
     async function createNewSalesTotal(tx) {
       
          let db = firebase.firestore();
       
               db.collection('systemsmartkiosk/'+companyName+'/sales/onlinesales/'+tx)
                                 .doc('totals')
                                 .set({
                                 
                                 itemid:0,
                                 salestotal: 0,
                                 transactionid: tx,
                                 clientname:currentUser.displayName,
                                 cartid:transactionid,                           
                                 currentdate:currentdate,
                                 currenttime:currenttime,                        
                                },{merge:true});
                                updateTransaction(tx);                      
       
           Alert.alert('Success','Online Sales Record Created!',[{text: 'Ok',},],{ cancelable: false });
         }
       
       
         async function updateTransaction(txid) {
       
           const db2 = firebase.firestore();
       
            db2.collection('systemsmartkiosk/'+companyName+'/sales')
               .doc('onlinesales')
               .set({
                      transactionid: txid,
                    },{merge:true});   
                      
                    updateCartTotal(txid);
         }

   // Add Cart Items Business Side
  
     async function updateCartTotal(businesstxid) {     
      
      const db2 = firebase.firestore();
            
          db2.collection('systemsmartkiosk/'+companyName+'/sales/onlinesales/'+businesstxid)
            .doc('totals')
            .set({    
            salestotal:salesTotal,
            transactionid: businesstxid,
            itemid:itemId,
            clientname:currentUser.displayName, 
            cartid:transactionid,                          
            currentdate:currentdate,
            currenttime:currenttime,             
        },{merge:true}); 

        getCartItems(businesstxid)
        console.log('sales current', salesTotal, itemId) 
    }
   async function getCartItems(businesstxid) {
    
          let doc =  firebase
            .firestore()
            .collection('systemsmartkiosk/'+userstring+'/sales/online/'+transactionid)
            .where('productid', '!=', null)
            .onSnapshot(querySnapshot => {

              let dataObjProduct = [];
              querySnapshot.forEach(documentSnapshot => {
    
               dataObjProduct = (documentSnapshot.data());               
               
               copyCartList(dataObjProduct,businesstxid); 
               updateStock(dataObjProduct);
               updateDailySalesOnline(dataObjProduct); 
              // console.log('doc data',dataObjProduct,'item id',dataObjProduct.itemid);

              });             
            });
  }
    
  async function copyCartList(dataObjProduct,businesstxid) {
    
          let itemid = (dataObjProduct.itemid).toString();
          let productid = dataObjProduct.productid;
          let description = dataObjProduct.description; 
          let buyingprice = dataObjProduct.buyingprice;
          let sellingprice = dataObjProduct.sellingprice;
          let imageurl = dataObjProduct.imageurl; 
          let salestotal = dataObjProduct.salestotal

          //console.log('doc data',dataObjProduct,'item id',dataObjProduct.sales,'username',currentUser.displayName);
         const db = firebase.firestore();
           
           db.collection('systemsmartkiosk/'+companyName+'/sales/onlinesales/'+businesstxid)
                                  .doc(itemid)
                                  .set({
    
                                  itemid:itemid,
                                  clientname:currentUser.displayName,
                                  cartid:transactionid,
                                  productid: productid,
                                  description: description,
                                  buyingprice:buyingprice,
                                  sellingprice: sellingprice,
                                  imageurl: imageurl, 
                                  salestotal:salestotal,                           
                                  currentdate:currentdate,
                                  currenttime:currenttime,
    
                                 },{merge:true});
                                 console.log('doc data',dataObjProduct,'item id',dataObjProduct.itemid);
                            //addTotalSales(itemid, sales,businesstxid);
                             
    
                  }       

    async function updateStock(dataObjProduct) {

      let productid = dataObjProduct.productid;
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
        currentstock = (dataObj.currentstock*1)-1;   
        updateStockAll(dataObjProduct,currentstock)      
    }
  }  
    async function updateStockAll(dataObjProduct, currentstock) {
      
      let productid = dataObjProduct.productid;
      let buyingprice = dataObjProduct.buyingprice;         
      let sellingprice = dataObjProduct.sellingprice; 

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

         const db2 = firebase.firestore();
           
        db2.collection('systemsmartkiosk/'+companyName+'/stocklist')
                           .doc('stocktotal')
                           .set({

                        stockbuytotal:(stockBuyTotal*1)-(1*buyingprice),
                        stockselltotal:(stockSellTotal*1)-(1*sellingprice),

                          },{merge:true});
    }     
    

      async function updateDailySalesOnline(dataObjProduct) {
    
          let productid = dataObjProduct.productid;   
          let salesstock = 0;
    
          firebase.initializeApp(keys.firebaseConfig);
              
          let doc = await firebase
          .firestore()
          .collection('systemsmartkiosk/'+companyName+'/dailysalesonline/'+yearmonth+'/'+today)
          .doc(productid)
          .get();
    
          if (!doc.exists){
            Alert.alert('ERROR Daily Online Sales Record NOT found!')
          } else {
            let dataObj = doc.data();
            salesstock = (dataObj.salesstock*1)+1;   
            updateDailySalesAllOnline(dataObjProduct,salesstock)
        }
      }   
        async function updateDailySalesAllOnline(dataObjProduct,salesstock) {
          
          let productid = dataObjProduct.productid;
          let buyingprice = dataObjProduct.buyingprice;         
          let sellingprice = dataObjProduct.sellingprice; 

          const db = firebase.firestore();
               
          db.collection('systemsmartkiosk/'+companyName+'/dailysalesonline/'+yearmonth+'/'+today)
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

                              CalculateTotals();
          
        /*    if (number==1){
              Alert.alert('Success','Cart Contents Updated to the Business List!',[{text: 'Ok',
                },],{ cancelable: false });
            } 
            if (number!=1){
              Alert.alert('Success','Cart Contents Updated to the Business List!',[{text: 'Ok', 
                onPress: () => navigation.goBack(),},],{ cancelable: false });
            }*/

        }
       
         async function CalculateTotals() {
            
              let totalbuy =0, totalsell = 0;
        
              let doc =  firebase
                .firestore()
                .collection('systemsmartkiosk/' + companyName + '/stocklist')
                .where('productid', '!=', null)
                .onSnapshot(querySnapshot => {
        
                  querySnapshot.forEach(documentSnapshot => {
        
                    totalbuy = totalbuy + (documentSnapshot.data().stockbuyprice);
                    totalsell = totalsell + (documentSnapshot.data().stocksellprice);
                   
                   // setStockBuyTotal(totalbuy);
                   // setStockSellTotal(totalsell);
         
                  });
                  updateStockTotals(totalbuy,totalsell)
                });
              }
        
                async function updateStockTotals(totalbuy,totalsell) {
                  const db1 = firebase.firestore();
                   
                     db1.collection('systemsmartkiosk/'+companyName+'/stocklist')
                                   .doc('stocktotal')
                                   .set({      
                                stockbuytotal:totalbuy,
                                stockselltotal:totalsell,                                                  
                                currentdate:currentdate,
                                currenttime:currenttime,     
                                  },{merge:true});
                   //  console.log('stock',totalbuy,totalsell);
        
                getDailySalesTotal();  
                }
          async function getDailySalesTotal() {
        
             
            let dailysalesbuy = 0, dailysalessell = 0;
        
              let doc2 =  firebase
              .firestore()
              .collection('systemsmartkiosk/'+companyName+'/dailysalesonline/'+yearmonth+'/'+today)
              .where('salesstock', '!=', 0)
              .onSnapshot(querySnapshot => {
        
                querySnapshot.forEach(documentSnapshot => {
        
                  dailysalesbuy = dailysalesbuy + (documentSnapshot.data().salesbuyprice);
                  dailysalessell = dailysalessell + (documentSnapshot.data().salessellprice);
        
                //  setSalesBuyTotal(dailysalesbuy);
                 // setSalesSellTotal(dailysalessell);
        
                });
                updateDailySalesTotal(dailysalesbuy,dailysalessell);
              //  console.log('dailysale',dailysalesbuy,dailysalessell)
              });
            }
        
              async function updateDailySalesTotal(dailysalesbuytotal,dailysalesselltotal) {
               //setLoading(true)
                const db2 = firebase.firestore();
        
                db2.collection('systemsmartkiosk/'+companyName+'/dailysalesonline/'+yearmonth+'/'+today)
                .doc('salestotal')
                .set({      
                      dailysalesbuytotal:dailysalesbuytotal,
                      dailysalesselltotal:dailysalesselltotal,                                         
                      currentdate:currentdate,
                      currenttime:currenttime,     
               },{merge:true});
               //setLoading(false)
         //   console.log('dailysale',salesBuyTotal,salesSellTotal)
        
            //navigation.navigate('CashSaleReport',{transactionid:transactionId,companyname:companyName});
        
              }

     async function fetchRecord(transactionid,companyname) {
      setTransactionId(transactionid); 
      setCompanyName(companyname);   
      setCartListVisible(false);      
     }

     // Modal Return
  const CatList =  () =>{
  
  return (
      <Modal  transparent={true}
      visible={cartListVisible}
      onRequestClose={() => setCartListVisible(false)}>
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
              onPress={()=>fetchRecord(Notification.transactionid,Notification.companyname)}> 
              <View style={[styles.carda,{backgroundColor: 'rgba(6, 83, 184, 0)',padding:10}]}>
               <Text style={styles.namet}>TRANSACTION ID_: {Notification.transactionid}</Text> 
               <Text style={styles.name}>CLIENT NAME_____: {Notification.clientname}</Text>
               <Text style={styles.name}>BUSINESS NAME__: {Notification.companyname}</Text> 
               <Text style={styles.name}>DATE & TIME______: {Notification.currentdate}--{Notification.currenttime}</Text> 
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


  // Main Return

  return (
    <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}>    
      <View style={styles.container1}> 
       <View style={[styles.cardt,{ flexDirection: 'row-reverse',backgroundColor:'transparent'}]} >
          <TouchableOpacity style={styles.button2} onPress={()=>setCartListVisible(true)}>
            <MaterialCommunityIcons name='cart-arrow-up' color='white' size={20}/>
            <Text style={styles.name}>Pending</Text>
           </TouchableOpacity>
       <TouchableOpacity style={styles.button2} onPress={()=>checkOut()} >
            <MaterialCommunityIcons name='cash-register' color='white' size={20}/>
            <Text style={styles.name}>Check Out</Text>
         </TouchableOpacity>                
       </View>       
      <View style={styles.cardt}>
      <Text style={styles.titleText1}> Business Name: {companyname} </Text>
      <Text style={styles.titleText1}>Cart_Id: {transactionId}_  _Client Name: {currentUser.displayName}</Text>
      <Text style={styles.titleText1}>No. of Items: {itemId}_ _Total Ksh:{salesTotal}</Text> 
    </View>  
    {CatList()}
    <FlatList 
      style={styles.root}
      data={data}
      keyExtractor={item => item.itemid}
      renderItem={item => {   

        const Notification = item.item
          
        return (          
          <View style={styles.cardp}> 
           <TouchableOpacity  style={{ flexDirection: 'row'}} >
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
      backgroundColor:  'rgba(2, 107, 177, 0.77)', 
      shadowColor: '#5b3a70',
      elevation: 0,
      padding: 5,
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
  button2: {
    backgroundColor: 'rgba(0, 149, 248, 0.88)', 
    borderRadius: 35,
    padding: 5,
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