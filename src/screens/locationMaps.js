//import { Box, Button, ButtonText, Text, Center } from '@gluestack-ui/themed';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { SafeAreaView,TouchableOpacity, StyleSheet, Text,TextInput,View} from 'react-native';
import { useEffect, useState, useContext } from 'react';
import * as Location from 'expo-location';

//let foregroundSubscription: { remove: () => void; } | null = null

export default function LocationMaps()  {
  const [userLocation, setUserLocation] = useState({latitude:55,longitude:60})
  const [userAddress, setUserAddress] = useState()
  const [locationErrorMsg, setLocationErrorMsg] = useState('')

  const [destination, setDestination] = useState({latitude: 0.28,longitude: 37.9,});
  const [origin, setOrigin] = useState({latitude: 0.28,longitude: 37.91,});

  // To get the user permission for the foreground location access and fetch the location
  const getUserLocation = async () => {
      const foreground = await Location.requestForegroundPermissionsAsync()
          if(!foreground.granted) {
            setLocationErrorMsg('Permission to access location was denied')
          }
      const { granted } = await Location.getForegroundPermissionsAsync()
      if(!granted) {
        setLocationErrorMsg('Location tracking denied!')
        return
      }
      // Best practice to remove the subscription before fetching it to stop already running location fetching 
      //foregroundSubscription?.remove()

      foregroundSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
        },
        async (location) => {
         console.log('location'+location.coords.latitude,location.coords.longitude)
            setUserLocation({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude
          })
          // To get the user address from the location coordinates 
          let address = await Location.reverseGeocodeAsync({ 
            latitude: location.coords.latitude, longitude: location.coords.longitude
          })
          console.log('address'+address[0])
          setUserAddress(address[0])
        }
      )
    }     
       
return(          
          <View  style={styles.container}>
          <MapView style={styles.map} region={{...userLocation, latitudeDelta: 0.05,
          longitudeDelta: 0.05,}} provider={PROVIDER_GOOGLE}>
  
        <MapViewDirections
          origin={origin}
          destination={destination}
          apikey="AIzaSyAcIDLQaHIl0dkY0k3aEpIshUKNeb1BlkE"
          strokeWidth={4}
          strokeColor="red"
          mode={'TRANSIT'}
        />
         <Marker coordinate={origin} title="Starting Point"/>
         <Marker coordinate={destination} title="Destination Point"/>
         <Marker coordinate={userLocation} title="Me"/>
        </MapView>
          <TouchableOpacity onPress={getUserLocation}>
                  <Text >Start Tracking</Text>
              </TouchableOpacity>
          <View> 
            {userAddress ? 
            <View>
              <Text >{userAddress?.name}, {userAddress.district}</Text>
            <Text >{userAddress?.postalCode}</Text>
            <Text >{['Latitude ',userLocation.latitude,' Longitude ',userLocation.longitude]}</Text>
            </View> : <Text>Address Not Found</Text>  
          }
          </View>
         
  
          </View>
      
        );
    }
        const styles = StyleSheet.create({
            container: {
              flex: 1,
              backgroundColor: '#fff',
              justifyContent:'center',
            },
         map: {  flex: 1},
          
          });