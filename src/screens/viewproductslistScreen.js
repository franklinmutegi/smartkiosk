import { useIsFocused } from '@react-navigation/native';
import React, { useContext,useEffect, useState,useRef } from 'react';
import { FlatList,Modal, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';
import { Divider, List, Title, Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';

//import { faCamera } from '@fortawesome/free-solid-svg-icons';
import FormInputRef from '../components/formInputref.js';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
import { AuthContext } from '../context/authProvider';
//import { MessageLink } from '@chatkitty/core';
import { getFirestore, doc, setDoc,getDoc, onSnapshot } from 'firebase/firestore';
export default function ViewProductsList ({ navigation }) {
  
  const image = require('../assets/background3.jpg');
  firebase.initializeApp(keys.firebaseConfig);
  const db = firebase.firestore();

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;  
  const { user,setUser } = useContext(AuthContext);
  const [data, setData] = useState ([]);
  const [dataBusiness, setDataBusiness] = useState ([]);
  const [companyName, setCompanyName] = useState ('');

  const [filteredData, setFilteredData] = useState([]);
  const onChangeSearch = query => setSearchQuery(query);
  const [searchQuery, setSearchQuery] = useState('');

  const [filteredDataBusiness, setFilteredDataBusiness] = useState([]);
  const onChangeSearchBusiness = query => setSearchQueryBusiness(query);
  const [searchQueryBusiness, setSearchQueryBusiness] = useState('');

  const isFocused = useIsFocused();
  const [chooseBusiness, setChooseBusiness] = useState(true); 
  const [multipleItems, setMultipleItems] = useState(false);
  const [itemQuantity, setItemQuantity] = useState(1); 
  let i = 0;
  const [productId, setProductId] = useState(null); 
  const [salesTotal, setSalesTotal] = useState(0);
  const [transactionId, setTransactionId] = useState(null);
  const [itemId, setItemId] = useState(0);
  const [cart, setCart] = useState(0);
  const [shoppingList, setShoppingList] = useState([]);
  const [listLoaded, setListLoaded] = useState(false);
  let list =(shoppingList);
  let listitem = 0;
  const listitemRef = useRef(0);
  const userstring = currentUserUID.toString();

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

    async function getPriceList(){
      
      let doc =  firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/pricelist')
      .onSnapshot(querySnapshot => {
        const items = [];
  
        querySnapshot.forEach(documentSnapshot => {
          items.push({
            ...documentSnapshot.data(),
            key: documentSnapshot.id,
          });
        });
  
        setData(items);
        setFilteredData(items);       
      
      });
    }
    getPriceList();

     async function getBusinessInfo(){
          
        try{
    
          let doc = firebase
          .firestore()
          .collection('userssmartkiosk')
          .where('designation', '==', 'Business')
          .where('userlevel', '==', 4)
          .where('approved', '==', true)
          .onSnapshot(querySnapshot => {
            const business = [];
      
            querySnapshot.forEach(documentSnapshot => {
              business.push({
                ...documentSnapshot.data(),
                key: documentSnapshot.id,
              });
            });
            setFilteredDataBusiness(business);
            setDataBusiness(business);
          });
          } catch (error) {
              // console.error(error);
              Alert.alert('Fetch Error',error.message.toString(),[{text: 'Ok'},],{ cancelable: false });  
          }
        }
        getBusinessInfo();
        //fetchShoppingList();
  },[companyName]);

  useEffect(() => {
    const searchFilterFunction = (text) => {

      if(!companyName){
        Alert.alert('Attention!','Please Choose a Specific Shop to View Products available.',[{text: 'Ok',},],{ cancelable: false });
      
      }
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
            if (newData.length==0 && listLoaded) {
              Alert.alert('Ooops',list[listitemRef.current]+' Not Found in Catalogue!Press Ok to Continue',[{text: 'Ok', 
                onPress:()=>CheckShoppingList()},],{ cancelable: false })
            }
            console.log('filtered data',filteredData)        
        } else {
            setFilteredData(data);
           console.log('no data',filteredData)
        }
    }
    
    searchFilterFunction(searchQuery)
    },[searchQuery]);

    useEffect(() => {
      const searchFilterFunctionBusiness = (text) => {
          if(text){  
            
            console.log('text',text) 
              const newData = dataBusiness.filter(item => {        
                
                if(item.companyname){ 
                 const itemData = item.companyname ? item.companyname.toUpperCase() : ''.toUpperCase();
                  const textData = text.toUpperCase();
                  console.log('item first name',item.companyname)
                  return itemData.indexOf(textData) > -1;
                }
              })
              setFilteredDataBusiness(newData);
              //console.log('filtered data',filteredData)        
          } else {
              setFilteredDataBusiness(dataBusiness);
             // console.log('no data',filteredData)
          }
      }
      
      searchFilterFunctionBusiness(searchQueryBusiness)
      },[searchQueryBusiness]);

      // Fetch the recorded Shopping List
      useEffect(() => {
        const docRef = doc(db, 'systemsmartkiosk', userstring, 'sales', 'online', 'shoppinglist', 'shoppinglist');
      
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            const shoppingList = data?.items || [];
            setShoppingList(shoppingList);
            console.log('Real-time shopping list update:', shoppingList);
          } else {
            console.log('No shopping list found');
            setShoppingList([]);
          }
        }, (error) => {
          console.error('Error listening to shopping list:', error);
          setShoppingList([]);
        });
      
        return () => unsubscribe(); // Clean up listener on unmount
      }, [userstring]);
      async function CheckShoppingList() {
         if (!listLoaded) {
          return;
         }
         //listitemRef.current += 1
         LoadShoppingList(listitemRef.current+=1);
        // listitemRef.current += 1;
      }
      async function LoadShoppingList(item) {        
          
       // listitem++;
       setListLoaded(true);
       if (item>list.length-1) {
        listitemRef.current=0;
        setListLoaded(false);
        setSearchQuery('');
        Alert.alert('Attention!','End of Shopping List!',[{text: 'Ok',},],{ cancelable: false });
        return;
      }
        setSearchQuery(list[item]);         
      }
    const ChooseBusiness =  () =>{
    
    return (
        <Modal  transparent={true}
        visible={chooseBusiness}
        onRequestClose={() => setChooseBusiness(false)}>
       <View  style={{ backgroundColor: 'rgba(6, 20, 172, 0.52)', flex:1}}>
        <View style={styles.root}>
         <ImageBackground source={image} style={styles.image}>
        <View  style={{ backgroundColor: 'rgba(6, 83, 184, 0.23)', flex:1}}>    
          <View style={styles.cardt}>     
          <Searchbar
            placeholder='Name of Business'
            onChangeText={onChangeSearchBusiness}
            value={searchQueryBusiness}
          />
        </View>        
        <FlatList 
          style={styles.root}
          data={filteredDataBusiness}
          keyExtractor={item => item.companyname}
          renderItem={item => {   
    
            const Notification = item.item
                 
            return (          
              <View style={styles.cardp}> 
               <TouchableOpacity  style={{ flexDirection: 'row'}}
                onPress={()=> fetchRecord(Notification.companyname,Notification.firstname)}> 
                <View style={[styles.carda,{backgroundColor: 'rgba(6, 83, 184, 0)',padding:10,width: '90%'}]}>
                 <Text style={styles.namet}>COMPANY NAME_: {Notification.companyname}</Text> 
                 <Text style={styles.name}>OWNERS NAME__: {Notification.firstname}</Text>
                </View>    
            </TouchableOpacity> 
            <TouchableOpacity style={[styles.button1]} >
                  <MaterialCommunityIcons name='google-maps' color='white' size={20}/>
                   <Text style={styles.name}>Location</Text>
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

    const MultipleItems = () =>{

      return (       
               <Modal  transparent={true}
                       visible={multipleItems}
                       onRequestClose={() => setMultipleItems(false)}>
                 <View  style={{ backgroundColor: 'rgba(86, 21, 172, 0.64)', flex:1,}}>
                       <View style={styles.tab}>
                           <FormInputRef autoFocus={true}              
                                         labelName='Number of Items'        
                                         value={itemQuantity}
                            onChangeText={(setitemquantity) => setItemQuantity(setitemquantity)}
                           />
                     <TouchableOpacity style={[styles.button2]} onPress={()=>getProductDetails(productId)} >
                          <MaterialCommunityIcons name='cart-plus' color='white' size={20}/>
                          <Text style={styles.name}>Add Items</Text>
                      </TouchableOpacity>                       
                     </View>
                   </View>
               </Modal>        
       );
   }

    const fetchRecord = (companyname,firstname) =>{
      setChooseBusiness(false);
      setCompanyName(companyname);
      if(!companyname){
        Alert.alert('Attention!','Please Choose a Specific Shop to View Products available.',[{text: 'Ok',},],{ cancelable: false });
      
      }
    }
 function addtoCart(productid) {
  setItemQuantity(1);
  getProductDetails(productid)
 }
 const addMultiple = (productid) =>{
  setMultipleItems(true);
  setProductId(productid)
}

//Create New Cart

 async function createNewCart(){       

             let doc = await firebase
          .firestore()
          .collection('systemsmartkiosk/'+userstring+'/sales')
          .doc('onlinesales')
          .get();
    
          if (!doc.exists){
            Alert.alert('ERROR Client data NOT found!')
          } else {

            let dataObj = doc.data(); 
            createCartList(dataObj.transactionid); 

            console.log('transaction id',dataObj.transactionid,userstring )
          
          }
   }

   async function createCartList(txid) {

    let tx = (parseInt(txid)+1).toString();
    setTransactionId(tx);

   const db = firebase.firestore();

    db.collection('systemsmartkiosk/'+userstring+'/sales/online/cartlist')
                          .doc(tx)
                          .set({
                          clientname:currentUser.displayName,
                          transactionid: tx,
                          companyname:companyName,
                          currentdate:currentdate,
                          currenttime:currenttime,                         
                         },{merge:true});
                         createNewCartTotal(tx); 
                         console.log('transaction id',txid,tx )
    }

   async function createNewCartTotal(tx) {

   const db = firebase.firestore();

          db.collection('systemsmartkiosk/'+userstring+'/sales/online/'+tx)
                          .doc('totals')
                          .set({
                          
                          itemid:0,
                          salestotal: 0,
                          transactionid: tx,
                          companyname:companyName,                           
                          currentdate:currentdate,
                          currenttime:currenttime,                        
                         },{merge:true});
                         updateTransaction(tx);                      

    Alert.alert('Success','New Cart Created!',[{text: 'Ok',},],{ cancelable: false });
  }


  async function updateTransaction(txid) {

    const db2 = firebase.firestore();

     db2.collection('systemsmartkiosk/'+userstring+'/sales')
        .doc('onlinesales')
        .set({
               transactionid: txid,
             },{merge:true}); 
             
        setCart(1);
        setSalesTotal(0);
        console.log('transaction id',txid )
  }

  //Add Items to Cart

 async function getProductDetails(productid){
    
           console.log('item selected', productid,transactionId)
          
                let doc = await firebase
                .firestore()
                .collection('systemsmartkiosk/'+companyName+'/stocklist')
                .doc(productid)
                .get();
          
                if (!doc.exists){
                  Alert.alert('ERROR Product Record NOT found!')
                } else {
                  let dataObj = doc.data();
                  console.log('stock product details',dataObj)
                  setMultipleItems(false);
                getCartTotal(dataObj);           
              }          
         }
    
        
        async function getCartTotal(dataObjProduct) {
    
          let doc2 = await firebase
          .firestore()
          .collection('systemsmartkiosk/'+userstring+'/sales/online/'+transactionId)
          .doc('totals')
          .get();
    
          if (!doc2.exists){
            Alert.alert('Cart Records Not Found')
          } else {
            
            let dataObj = doc2.data();
            setSalesTotal(dataObj.salestotal); 
            //setItemId(dataObj.itemid);  
            console.log('sales total',dataObj.salestotal, 'item id', dataObj.itemid ,'dataob',dataObjProduct)
    
          addSalesList(dataObjProduct,dataObj);
          }      
        }
    
    async function addSalesList(dataObjProduct,dataObj) {
    
          let productid = dataObjProduct.productid;
          let description = dataObjProduct.description;
          let buyingprice = dataObjProduct.buyingprice;
          let sellingprice = dataObjProduct.sellingprice; 
          let currentstock = dataObjProduct.currentstock;
          let imageurl = dataObjProduct.imageurl;

          let itemid = (dataObj.itemid);
          let salestotal = (dataObj.salestotal*1);
          
                    
          for(; i<itemQuantity;){
                 
            itemid = (parseInt(itemid)+1).toString();            
            setItemId(itemid);
            salestotal = (salestotal*1)+(sellingprice*1);
            setSalesTotal(salestotal)

         const db = firebase.firestore();
           
           db.collection('systemsmartkiosk/'+userstring+'/sales/online/'+transactionId)
                                  .doc(itemid)
                                  .set({
    
                                  itemid:itemid,
                                  clientname:currentUser.displayName,
                                  productid: productid,
                                  description: description,
                                  buyingprice:buyingprice,
                                  sellingprice: sellingprice,
                                  currentstock:currentstock,
                                  imageurl: imageurl, 
                                  salestotal:salestotal,  
                                  companyname:companyName,                         
                                  currentdate:currentdate,
                                  currenttime:currenttime,    
                                 },{merge:true});                                 
                                
                                 i++;            
                      }
                             addTotalSales(itemid, salestotal);
                             setItemQuantity(1)    
                  }       
    
    async function addTotalSales(itemid, salestotal) {
    
            const db2 = firebase.firestore();
            
          db2.collection('systemsmartkiosk/'+userstring+'/sales/online/'+transactionId)
            .doc('totals')
            .set({
    
            salestotal:salestotal,
            transactionid: transactionId,
            itemid:itemid,    
            companyname:companyName,                       
            currentdate:currentdate,
            currenttime:currenttime,
    
        },{merge:true});   
        //LoadShoppingList(); 
         //   getSalesList();    
 if(itemQuantity==1){
  Alert.alert('Success','A single Item Added to Cart!',[{text: 'Ok', 
    onPress:()=>CheckShoppingList()},],{ cancelable: false });
 }
 if(itemQuantity>1){
  Alert.alert('Success',+itemQuantity +' Items added to Cart!',[{text: 'Ok',
    onPress:()=>CheckShoppingList()},],{ cancelable: false });
 }
    }

  return (
    <View  style={styles.root}>   
      <ImageBackground source={image} style={styles.image}>
       <View style={styles.container1}>  
       <View style={[styles.cardt,{ flexDirection: 'row-reverse',backgroundColor:'transparent'}]} >
       <TouchableOpacity style={styles.button2} onPress={()=>navigation.navigate('ViewCartList',{transactionid:transactionId,companyname:companyName})}>
                   <MaterialCommunityIcons name='cart-arrow-right' color='white' size={20}/>
                  <Text style={styles.name}>View Cart</Text>
           </TouchableOpacity>
       <TouchableOpacity style={styles.button2} onPress={()=>createNewCart()} >
                     <MaterialCommunityIcons name='creation' color='white' size={20}/>
                  <Text style={styles.name}>New Cart</Text>
                </TouchableOpacity>  
     <TouchableOpacity style={styles.button2} onPress={()=>LoadShoppingList(listitemRef.current)} >
              <MaterialCommunityIcons name='file-document-outline' color='white' size={20}/>
             <Text style={styles.name}>Load List</Text>
            </TouchableOpacity>                
       </View>
      <View style={styles.cardt}>
      {ChooseBusiness()}
      <Text style={styles.titleText1}>{companyName}_ Cart No. {transactionId}</Text>           
      <Searchbar
        placeholder='Search for a Product'
        onChangeText={onChangeSearch}
        value={searchQuery}
        onClearIconPress={() => {CheckShoppingList()}}
      />
    </View>  
    {MultipleItems()}      
    <FlatList 
      style={styles.root}
      data={filteredData}
      keyExtractor={item => item.productid}
      renderItem={item => {   

        const Notification = item.item
             
        return (  
          <View style={[styles.cardp,{flexDirection: 'column'}]}>        
          <View style={[styles.cardp,{backgroundColor:'rgba(54, 4, 94, 0.25)', }]}> 
           <TouchableOpacity  style={{ flexDirection: 'row'}}
            >
          <View style={styles.card}> 
          <Image source={{uri: Notification.imageurl}} style={{resizeMode:'cover',width: 120, height: 100, borderRadius: 5,}} />              
           </View>  
            <View style={styles.carda}>
             <Text style={styles.namet}>ITEM ID_: {Notification.productid}</Text> 
             <Text style={styles.name}>DESC.___: {Notification.description}</Text>  
             <Text style={styles.name}>PRICE___: {Notification.sellingprice}</Text>
            </View>    
     </TouchableOpacity>     
   </View>
   {cart?<View style={[styles.cardp,{flexDirection: 'row',backgroundColor:'transparent'}]}> 
   <TouchableOpacity  style={[styles.button,styles.infoButton,,]}
            onPress={()=>addtoCart(Notification.productid)}>
           <MaterialCommunityIcons name='cart-plus' color='orange' size={20}/>
           <Text style={{ color: 'orange',fontSize: 11 }}>Add to Cart</Text>
         </TouchableOpacity>
         <TouchableOpacity
           style={[styles.button,styles.dangerButton,]}
           onPress={()=>addMultiple(Notification.productid)}>
          <MaterialCommunityIcons name='cart-arrow-down' color='orange' size={20}/>
          <Text style={{ color: 'orange',fontSize: 11 }}>Add Multiple</Text>
     </TouchableOpacity> 
</View>:<View></View>}
</View>
    )
      }}      
    />  
     <TouchableOpacity style={styles.floating} onPress={()=> setChooseBusiness(true)}>
                <MaterialCommunityIcons name='creation' color='orange' size={25}/>
                  <Text style={{ color: 'orange',fontSize: 11 }}>View Shops</Text>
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
      shadowColor: '#f7f9fb',
       flex: 1,        
    },
    image: {
      flex:1,
      resizeMode:'cover',      
    },    
  container1: {
    backgroundColor: 'rgba(247, 156, 20, 0.34)',    
   flex: 1,   
   alignItems: 'center',  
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
      fontSize: 20,
      marginBottom: 7,
      color:'white',
      fontWeight:'200',
    },
    cardt: {    
      borderRadius: 2,
      backgroundColor: 'rgba(53, 4, 94, 0.43)', 
      shadowColor: '#5b3a70',
      shadowRadius: 5,
      elevation: 0,
      padding: 2,
      marginTop: 2,
      width: '99%',
      alignItems: 'center',
    },
    card: {
      backgroundColor: 'transparent',
      borderRadius: 5,
      elevation:0,    
      marginTop: 5,
      width: '40%',
      alignItems: 'center',       
      padding: 5,
          
    },
    carda: {    
      borderRadius: 5,
      backgroundColor: 'transparent', 
      shadowColor: '#5b3a70',
      shadowRadius: 5,
      elevation: 0,
      padding: 2,
      marginTop: 5,
      marginLeft: 2,
      marginRight: 2,
      width: '60%',
      alignItems: 'flex-start',  
      flexDirection: 'column', 
    },
    cardp: {    
    borderRadius: 4,
    backgroundColor: 'rgba(53, 4, 94, 0.43)', 
    shadowColor: '#5b3a70',
    shadowRadius: 5,
    elevation: 0,
    padding: 0,
    marginTop: 2,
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
    backgroundColor: 'rgba(54, 4, 94, 0.62)', 
    borderRadius: 50,
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 60,
    height: 40,  
    marginVertical: 5,
    marginLeft: 10,
    borderRadius: 5,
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
  button2: {
    backgroundColor: 'rgba(0, 149, 248, 0.88)', 
    borderRadius: 35,
    padding: 5,
    marginTop: 2,    
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 5,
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
  button1: {
    backgroundColor: 'transparent', 
    borderRadius: 35,
    padding: 1,
    marginTop: 0,    
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 0,
  },
  });