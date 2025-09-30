import React, { useContext, useState,useEffect  } from 'react';
import { StyleSheet, View,Alert,Image,Text, ImageBackground } from 'react-native';
import { IconButton, Title } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

import FormButton from '../components/formButton';
import FormInput from '../components/formInput';
import { AuthContext } from '../context/authProvider';
import { auth, app } from '../firebase';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import axios from 'axios';

const image = require('../assets/background4.jpg');

 //const urlbt = 'http://192.168.111.192:3000';
 const urlbt = 'https://rnokk-2c0f-fe38-233e-a3ac-297f-9ff4-a2ed-ce28.a.free.pinggy.link'

export default function PaymentMpesa({ route,navigation }) {

  const {item} = route.params; 
  console.log(item)
  const [clientId, setClientId] = useState('');
  const [clientWorkNo, setClientWorkNo] = useState(0);
  const [accountNo, setAccountNo] = useState(0);
  const [clientName, setClientName] = useState('');  
  const [otherNames, setOtherNames] = useState('');   
  const [routeNames, setRouteNames] = useState('');
  const [cargoFerried, setCargoFerried] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [otherInstructions, setOtherInstructions] = useState('');
  const [data, setData] = useState ([]);
  const [transporterId, setTransporterId] = useState ('');
  const [transporterName, setTransporterName] = useState('');
  const [bidNo,setBidNo] = useState('');
  const [bidAmount,setBidAmount] = useState(0);
  const [vehicleOffered,setVehicleOffered] = useState('');
  const [otherRemarks,setOtherRemarks] = useState('');
  const [receivedBidNo,setReceivedBidNo] = useState(''); 
  const [phoneNo,setPhoneNo] = useState(0);
  const [mpesaPhoneNo,setMpesaPhoneNo] = useState(0);
  const [paymentUrl, setPaymentUrl] = useState('');
  const [firstName, setFirstName] = useState('');
  const [companyName, setCompanyName] = useState('');   
  
  const { logout } = useContext(AuthContext);

  //const [urlb, setUrlb] = useState(''); 
  const [transactionNo, setTransactionNo] = useState(0); 

  firebase.initializeApp(keys.firebaseConfig);

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  let currentUserName = auth.currentUser.displayName  
  let mpesano = 254;

  useEffect(() => {
    async function getReceivedBidTicket(item){

      let doc = await firebase
      .firestore()
      .collection('users/'+currentUserUID+'/receivedbidticket')
      .doc(item.toString())
      .get();
  
      if (!doc.exists){
        Alert.alert('No Received Bid Ticket Found!')
      } else {
        let dataObj = doc.data();
        setData(dataObj);
        setReceivedBidNo(dataObj.receivedbidno);
        setClientId(dataObj.clientid);
        setClientName(dataObj.clientname);
        setClientWorkNo(dataObj.clientworkno);
        setAccountNo(dataObj.accountno);
        setRouteNames(dataObj.routenames);
        setCargoFerried(dataObj.cargoferried);
        setDueDate(dataObj.duedate);
        setOtherInstructions(dataObj.otherinstructions);
        setTransporterId(dataObj.transporterid);
        setTransporterName(dataObj.transportername);
        setBidAmount(dataObj.bidamount);
        setVehicleOffered(dataObj.vehicleoffered);
        setOtherRemarks(dataObj.otherremarks);
 // console.log('received bid no', dataObj.receivedbidno, 'submitted bid no', dataObj.submittedbidno)
      }
    }
    getReceivedBidTicket(item);

    async function getClientDetails(){

      let doc = await firebase
      .firestore()
      .collection('users/')
      .doc(currentUserUID)
      .get();
  
      if (!doc.exists){
        Alert.alert('No Client Record Found!')
      } else {
        let dataObj = doc.data();
        setData(dataObj);
        setFirstName(currentUserName);
        setOtherNames(dataObj.setothernames);
        setPhoneNo(dataObj.phoneno);
        setCompanyName(dataObj.companyname);

 // console.log('received bid no', dataObj.receivedbidno, 'submitted bid no', dataObj.submittedbidno)
      }
    }
    getClientDetails();

    async function getPaymentUrlServer(){

      let doc = await firebase
      .firestore()
      .collection('system/')
      .doc('serverconfig')
      .get();
  
      if (!doc.exists){
        Alert.alert('No Server Config File Found!')
      } else {
        let dataObj = doc.data();
        setData(dataObj);
        //setUrlb(dataObj.paymenturl);
        setTransactionNo(dataObj.transactionno);

    console.log('payment url response',dataObj.paymenturl);       
      }       
    }
    getPaymentUrlServer();

  },[]);

  async function makePayment() {
    console.log('payment url response',urlbt); 
    const url = urlbt+'/lipa';
    const response2 = await axios.post(url,{ 
    /*  transactionno:transactionNo+1,
      workticket:clientWorkNo,
      clientname:clientName,
      phoneno:mpesaPhoneNo, 
      accountno:accountNo,
      transportername:transporterName,
      bidamount:bidAmount,*/
      urlb:urlbt,      
    });
   
  }

  let datacallback=  {
    "Body": {
        "stkCallback": {
            "MerchantRequestID": "12345-67890-12345",
            "CheckoutRequestID": "abcdefghijklmnopqrstuvwxyz",
            "ResultCode": 0,
            "ResultDesc": "The service was accepted successfully",
            "CallbackMetadata": {
                "Item": [
                    {
                        "Name": "Amount",
                        "Value": 100
                    },
                    {
                        "Name": "MpesaReceiptNumber",
                        "Value": "ABCDEFGHIJ"
                    },
                    {
                        "Name": "Balance",
                        "Value": 0
                    },
                    {
                        "Name": "TransactionDate",
                        "Value": "2023-04-26 12:30:00"
                    },
                    {
                        "Name": "PhoneNumber",
                        "Value": "254712345678"
                    }
                ]
            }
        }
    }
  }

  async function makePaymentCallback() {
    console.log('payment callback url response',urlb); 
    const url = urlb+'/payment';
    const response2 = await axios.post(url,datacallback);
  }

  return (
    <View style={styles.container}>
     <ImageBackground source={image} style={styles.image}>
     <View style={styles.container1}>
    <View style={styles.cardt}>
      <Text style={styles.titleText1}>Make Payment Via Mpesa</Text>
    </View>
    <View style={styles.card}>
      <Text style={styles.titleText}>TICKET NO__________: {clientWorkNo}</Text>
      <Text style={styles.titleText}>BID AMOUNT________: {bidAmount}</Text>
      <Text style={styles.titleText}>ACCOUNT NO_______: {accountNo}</Text>
      <Text style={styles.titleText}>PROFILE PHONE NO: {phoneNo}</Text>
    </View>
    <View style={styles.cardd}> 
      <FormInput
        labelName='Mpesa Phone No.(Start with 254)'
        value={mpesano}
        autoCapitalize='none'
        onChangeText={(mpesaPhoneNo) => setMpesaPhoneNo(mpesaPhoneNo)}
      />
      </View>
      <View style={styles.cardd}> 
      <FormButton
        title='Make Payment'
        icon='cash-multiple'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={makePayment}
      />
       <FormButton
        title='Make Callback'
        icon='cash-multiple'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={makePaymentCallback}
      />
        <FormButton
        title='Back'
        icon='arrow-left-circle'
        modeValue='outlined'
        labelStyle={styles.loginButtonLabel}
        onPress={ () =>  navigation.navigate('AcceptReceivedBid')}        
      />
      </View>
      </View>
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
    backgroundColor: 'transparent',        
    flex: 1, 
    alignItems: 'center',
    paddingBottom: 15,
  },
  image: {
    flex:1,
    resizeMode:'cover',
    justifyContent:'center',
  },
  titleText1: {
    fontSize: 22,
    marginBottom: 7,
    color:'white'
  },
  titleText: {
    fontSize: 16,
    marginBottom: 5,
    borderRadius: 2,
    elevation: 0,
    padding: 2,
    fontWeight:'300'
  },
  loginButtonLabel: {
    fontSize: 16,
    color:'white'
  },
  navButtonText: {
    fontSize: 16,
    color:'purple'
  },
  navButton: {
    marginTop: 10
  },
  cardt: {    
    borderRadius: 0,
    backgroundColor: 'transparent',
    shadowColor: 'white',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 7,
    padding: 10,
    margin: 2,
    width: '90%',
    alignItems: 'center',
  },
  card: {    
    borderRadius: 5,
    backgroundColor: '#ffffff',
    shadowColor: '#5b3a70',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    padding: 15,
    marginTop: 5,
    width: '90%',
    alignItems: 'flex-start',
    
  },
  
  cardc: {    
    borderRadius: 25,
    backgroundColor: 'white',
    shadowColor: 'purple',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 12,
    paddingTop: 25,
    padding: 10,
    marginTop: 5,
    width: '60%',
    alignItems: 'center',    
  },
  cardd: {    
    borderRadius: 5,
    backgroundColor: 'transparent',
    shadowColor: 'white',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    paddingTop: 25,
    padding: 10,
    marginTop: 5,
    width: '90%',
    alignItems: 'center',    
  },
});