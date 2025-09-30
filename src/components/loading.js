import React from 'react';
import { ActivityIndicator, StyleSheet, View,Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const imagelogo = require('../assets/smartshopglobal.png');

export default function Loading() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size='large' color='#5b3a70' />
      {imagelogo && (<Image source={imagelogo} style={{width: 100, height: 100, borderRadius: 30, }} />)}
      <StatusBar translucent={true} backgroundColor='transparent' hidden={false} style='dark' /> 
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  }
});