import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { FlatList,Modal,Button, StyleSheet,View,Image,Alert,ImageBackground,TouchableOpacity, Text } from 'react-native';

import FormInputRef from '../components/formInputref.js';
import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';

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

firebase.initializeApp(keys.firebaseConfig);

export default async function DeleteItem (companyName,transactionId,itemId) {  
             
                let doc = await firebase
                .firestore()
                .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
                .doc(itemId)
                .get();
          
                if (!doc.exists){
                  Alert.alert('ERROR Product Record NOT found!')
                } else {
                  let dataObj = doc.data();
                  console.log('delete product details',dataObj)    
                  getProductDetails(dataObj.productid,companyName,transactionId); 
                  deleteItem(companyName,transactionId,itemId);        
              }
}

  async function deleteItem (companyName,transactionId,itemId) {
  
    console.log(itemId, 'deleted')
    Alert.alert('Success','Product Removed From Cart!')

    let doc = await firebase
    .firestore()
    .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
    .doc(itemId)
    .delete(); 
   }

async function getProductDetails(productid,companyName,transactionId){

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
              console.log('deleted product details',dataObj)

              getSalesTotal(dataObj,companyName,transactionId);           
          }
     }

 async function getSalesTotal(dataObjProduct,companyName,transactionId) {

      let doc2 = await firebase
      .firestore()
      .collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
      .doc('totals')
      .get();

      if (!doc2.exists){
        Alert.alert('ERROR Sales Record NOT found!')
      } else {
        
        let dataObj = doc2.data(); 
        console.log('delete sales total',dataObj.salestotal, 'item id', dataObj.itemid ,'dataob',dataObjProduct)

        subSalesList(dataObjProduct,dataObj,companyName,transactionId);
      }      
    }

     async function subSalesList(dataObjProduct,dataObj,companyName,transactionId) {
     
      let salestotal = dataObj.salestotal;   
      let balancedue = dataObj.balancedue;    
      let sellingprice = dataObjProduct.sellingprice;
      let sales = ((salestotal*1)-(sellingprice*1)); 
      let balance = ((balancedue*1)-(sellingprice*1));     

      subTotalSales(sales,balance,companyName,transactionId);
      updateStock(dataObjProduct,companyName);
      updateDailySales(dataObjProduct,companyName);

      return{
        sales,balance,
      }

 }       

async function subTotalSales(sales,balance,companyName,transactionId) {
  console.log('deleted sales total top',sales)
        const db2 = firebase.firestore();
        
       db2.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/'+transactionId)
        .doc('totals')
        .set({

        salestotal:sales,
        balancedue:balance,
        transactionid: transactionId,                                  
        currentdate:currentdate,
        currenttime:currenttime,

    },{merge:true}); 

     const db4 = firebase.firestore();
        db4.collection('systemsmartkiosk/'+companyName+'/sales/cashsales/saleslist')
                         .doc(transactionId)
                         .set({
                         salestotal:sales,
                         balancedue:balance,                                                    
                         currentdate:currentdate,
                         currenttime:currenttime,                        
                        },{merge:true});
                        
    console.log('deleted sales total bottom',sales)

//Alert.alert('Success','Total Sales Adjusted !',[{text: 'Ok',},],{ cancelable: false });
}

 async function updateStock(dataObjProduct,companyName) {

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
        currentstock = dataObj.currentstock+1;         
            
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
        
            db2.collection('systemsmartkiosk/'+companyName+'/dailystocklist/'+yearmonth+'/'+today)
                            .doc(productid)
                            .set({
                                currentstock:currentstock,
                               },{merge:true});
                  
      }
      
    }

    async function updateDailySales(dataObjProduct,companyName) {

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
        salesstock = dataObj.salesstock-1;      
         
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
    }
  