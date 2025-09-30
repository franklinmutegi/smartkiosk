import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FlatList, StyleSheet, View, Alert,ScrollView,ImageBackground,Image,TouchableOpacity, Text } from 'react-native';
//import { Tabs } from 'expo-router'
import { createStackNavigator } from '@react-navigation/stack';
import React, {useContext} from 'react';
//import { createMaterialBottomTabNavigator } from '@react-navigation/material-bottom-tabs';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { IconButton, Title } from 'react-native-paper';
import 'react-native-gesture-handler';
import { createDrawerNavigator, DrawerContent } from '@react-navigation/drawer';
import { useNavigationState, useNavigation } from '@react-navigation/native';
import { AuthContext } from './authProvider';
import { auth, app } from '../firebase';

import ChatServices from '../screens/chatServicesScreen';
import ChatScreen from '../screens/chatScreen';
import TransporterProfile from '../screens/businessProfileScreen';
import SettingsStack from './settingsStack';
import PaymentMpesa from '../screens/paymentMpesaScreen';
import ViewPriceList from '../screens/viewpricelistScreen';
import CreateProductPrice from '../screens/createProductPrice';
import UpdateProductPrice from '../screens/updateProductPrice';
import ViewStockList from '../screens/viewstocklistScreen';
import UpdateProductStock from '../screens/updateProductStock';
import ViewDailyStock from '../screens/viewdailystockScreen';
import UpdateDailyStock from '../screens/updateDailyStock';
import CashSalesList from '../screens/cashSalesList';
import AddItemPriceList from '../screens/additemPriceList';
import CashSaleReceipt from '../screens/cashSaleReceipt';
import CashSaleReport from '../screens/cashSaleReport';
import ViewDailySales from '../screens/viewdailysalesScreen';
import TabSalesList from '../screens/tabSalesList';
import Reports from '../screens/reports';
import PriceListReport from '../screens/priceListReport';
import DailyStockReport from '../screens/dailyStockReport';
import DailySalesReport from '../screens/dailySalesReport';
import StockListReport from '../screens/stockListReport';
import OnlineClientReport from '../screens/onlineClientReport';
import OnlineSalesReport from '../screens/onlineSalesReport';
import BongoChat from '../screens/bongoChat';

const imagelogo = require('../assets/smartshopmerchant.png');

const Tab = createBottomTabNavigator();
//const Tab = createMaterialBottomTabNavigator();
const TopTab = createMaterialTopTabNavigator();
const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();
 
export default function BusinessStack() {
  return (
<Drawer.Navigator initialRouteName="SSG-Merchant" 
  drawerContent={(props) => (
        <CustomDrawer {...props}/>
      )}
screenOptions={{
  headerStyle: { backgroundColor: '#5b3a70' },
  headerTintColor: '#ffffff',
  headerShown:true,
  drawerActiveTintColor: 'gold', 
  drawerInactiveTintColor: 'purple',
  drawerStyle: {
      backgroundColor: 'rgba(166, 19, 224, 0.3)',
      width: 240,},
  drawerType:'slide',     
  }} >
  <Drawer.Screen name="SSG-Merchant" component={HomeScreen} 
  options={{ drawerLabel: 'Business Operations', 
  drawerIcon:({focused,color,size})=>(<MaterialCommunityIcons 
          name={'van-utility'}  color={focused? 'gold':'purple'} size={22}/>),          
      }}
  />
  <Drawer.Screen name="SettingsBusiness" component={SettingsStack}
  options={{ drawerLabel: 'Settings', 
  drawerIcon:({focused,color,size})=>(<MaterialCommunityIcons 
          name={'account-settings'}  color={focused? 'orange':'purple'} size={22}/>),          
      }}
   />
    <Drawer.Screen name="BongoChat" component={BongoChat}
  options={{ drawerLabel: 'Ask-Bongo', 
  drawerIcon:({focused,color,size})=>(<MaterialCommunityIcons 
          name={'brain'}  color={focused? 'orange':'purple'} size={22}/>),          
      }}
   />
</Drawer.Navigator>
  )
}

function TabTops(){
  return(
    <TopTab.Navigator>
      <TopTab.Screen name="ViewPriceList" component={ViewPriceList}
        options={{ tabBarLabel: 'PriceList',                  
      }}
      />
      <TopTab.Screen name="ViewStockList" component={ViewStockList}
          options={{ tabBarLabel: 'StockList',                  
          }}
      />
    </TopTab.Navigator>
  );
}


function OperationsTabTops(){
  return(
    <TopTab.Navigator >
      <TopTab.Screen name="ViewDailyStock" component={ViewDailyStock}
        options={{ tabBarLabel: 'Daily Stock',                  
      }}
      />
      <TopTab.Screen name="CashSales" component={CashSalesList}
          options={{ tabBarLabel: 'Cash Sales',                  
          }}
      />
        <TopTab.Screen name="TabSales" component={TabSalesList}
          options={{ tabBarLabel: 'Tab Sales',                  
          }}
      />
       <TopTab.Screen name="ViewDailySales" component={ViewDailySales}
          options={{ tabBarLabel: 'Daily Sales',                  
          }}
      />
    </TopTab.Navigator>
  );
}
function CustomDrawer(props) {

  const { user } = useContext(AuthContext);
  //let currentuserid = user.id;
  let currentUserName = auth.currentUser.displayName;

  return (
    <ScrollView {...props}>
      <View style={styles.header}>
      <TouchableOpacity>
    {imagelogo && (<Image source={imagelogo} style={{width: 100, height: 100, borderRadius: 40, backgroundColor: '#5b3a70' }} />)}
    </TouchableOpacity>
        <Text style={styles.text}>Hi, {currentUserName}</Text>
      </View>
      <DrawerContent {...props} />
    </ScrollView>
  );
}

function HomeScreen() {
  return (
    <Stack.Navigator initialRouteName='PriceList' 
    screenOptions={{headerStyle: { backgroundColor: '#5b3a70' },
     headerTintColor: '#ffffff',
     headerTitleStyle: { fontSize: 22},
     headerShown:false,
     //headerTitle: "Home",
     //headerTransparent:false, 
     headerSearchBarOptions: {
            placeholder: "Friends",
            onChangeText: (event) => {
                searchFilterFunction(event.nativeEvent.text);
            },
        },     
     }}

   >
     <Stack.Screen name='PriceList' component={PriceList}
      options={({ navigation }) => ({
         headerRight: () => (
           <IconButton
             icon='account-settings'
             size={28}
             iconColor='#ffffff'
             onPress={() => navigation.navigate('SettingsStack')}
           />
         ),
         headerShown:false,
      
       })}
      />
     <Stack.Screen name='TransporterProfile' component={TransporterProfile} />
     <Stack.Screen name='CreateProductPrice' component={CreateProductPrice} />
     <Stack.Screen name='UpdateProductPrice' component={UpdateProductPrice} />
     <Stack.Screen name='ViewStockList' component={ViewStockList} />
     <Stack.Screen name='UpdateProductStock' component={UpdateProductStock} />
      
   </Stack.Navigator>
 );
}
function PriceList() {

  const navigationState = useNavigationState((state) => state);

  const getNestedRouteName = (state) => {
    if (!state) return null;
    const route = state.routes[state.index];
    if (route.state) {
      return getNestedRouteName(route.state);
    }
    return route.name;
   
  };

  const currentRouteName = getNestedRouteName(navigationState);
  const hideTabBarScreens = ['DailySalesReport','DailyStockReport','StockListReport',
    'PriceListReport','CashSaleReceipt','CashSaleReport','TabSales','AddItemPriceList',
    'ViewDailyStock','CashSales', 'UpdateDailyStock','PaymentMpesa','Chat'];

  return (
    <Tab.Navigator initialRouteName='TabViewPriceList' screenOptions={{
      headerShown:false, 
      headerStyle: { backgroundColor: '#ffffff' },
     headerTintColor: '#5b3a70',
     headerTitleStyle: { fontSize: 22},
       tabBarLabel: 'Initial Setup',       
       tabBarStyle: {
          display: hideTabBarScreens.includes(currentRouteName) ? 'none' : 'flex',
          backgroundColor: 'rgb(126, 199, 248)',
        }, 
        tabBarActiveTintColor:'rgba(248, 70, 0, 0.74)',
        tabBarInactiveTintColor:'purple', 
       }} 
      
       >
      <Tab.Screen name='TabViewPriceList' component={TabTops} 
      options={{ tabBarLabel: 'Initial Setup', 
        tabBarIcon:({focused,color,size})=>(<MaterialCommunityIcons 
          name={'shield-home-outline'}  color={focused? 'rgba(248, 70, 0, 0.74)' :'purple'} size={22}/>),          
      }} />
      <Tab.Screen name='Operations' component={DailyOperations} 
        options={{ tabBarLabel: 'Daily Operations', 
        tabBarIcon:({focused,color,size})=>(<MaterialCommunityIcons 
          name='point-of-sale'  color={focused? 'rgba(248, 70, 0, 0.74)':'purple'}  size={22}/>),
      }} 
      />
       <Tab.Screen name='AllReports' component={AllReports} 
        options={{ tabBarLabel: 'Reports', 
        tabBarIcon:({focused,color,size})=>(<MaterialCommunityIcons 
          name='file-cabinet'  color={focused? 'rgba(248, 70, 0, 0.74)':'purple'}  size={22}/>),
      }} 
      />
     
    </Tab.Navigator>
    );
}
/*
 <Tab.Screen name='MessageServices' component={MessageServices} 
        options={{ tabBarLabel: 'Chat', 
        tabBarIcon:({focused,color,size})=>(<MaterialCommunityIcons 
          name='message-text'  color={focused? 'orange':'purple'} size={22}/>),
      }}
      />
*/
function DailyOperations() {
  return (
    <Stack.Navigator initialRouteName='OperationsTabTops' 
     screenOptions={{headerStyle: { backgroundColor: '#5b3a70' },
      headerTintColor: '#ffffff',
      headerTitleStyle: { fontSize: 22},
      headerShown:false      
      }}>
      <Stack.Screen name='OperationsTabTops' component={OperationsTabTops} />
      <Stack.Screen name='UpdateDailyStock' component={UpdateDailyStock} />
      <Stack.Screen name='AddItemPriceList' component={AddItemPriceList} 
      options={{presentation: 'modal'}}/>
      <Stack.Screen name='CashSaleReceipt' component={CashSaleReceipt} />
      <Stack.Screen name='CashSaleReport' component={CashSaleReport} />         
      <Stack.Screen name='PaymentMpesa' component={PaymentMpesa} />
      <Stack.Screen name='ChatHome' component={ChatServices} />
    </Stack.Navigator>
  );
  
}

function AllReports() {
  return (
    <Stack.Navigator initialRouteName='Reports' 
      screenOptions={{headerStyle: { backgroundColor: '#5b3a70' },
      headerTintColor: '#ffffff',
      headerTitleStyle: { fontSize: 22},
      headerShown:false      
    }}>
      <Stack.Screen name='Reports' component={Reports} />
      <Stack.Screen name='CashSaleReport' component={CashSaleReport} />
      <Stack.Screen name='PriceListReport' component={PriceListReport} />
      <Stack.Screen name='StockListReport' component={StockListReport} />
      <Stack.Screen name='DailyStockReport' component={DailyStockReport} />
      <Stack.Screen name='DailySalesReport' component={DailySalesReport} />      
      <Stack.Screen name='OnlineSalesReport' component={OnlineSalesReport} /> 
      <Stack.Screen name='OnlineClientReport' component={OnlineClientReport} /> 
    </Stack.Navigator>
  );
  
}
function MessageServices() {
  return (
    <Stack.Navigator initialRouteName='ChatServices' 
      screenOptions={{headerStyle: { backgroundColor: '#5b3a70' },
      headerTintColor: '#ffffff',
      headerTitleStyle: { fontSize: 22},
      headerShown:false      
    }}>
      <Stack.Screen name='ChatServices' component={ChatServices} />
      <Stack.Screen name='Chat' component={ChatScreen} />
    </Stack.Navigator>
  );
  
}

const styles = StyleSheet.create({
  header:{    
    height:200,
    justifyContent:"center",
    alignItems:"center",
    alignContent:"center"
  },
  profileCircle:{
    width:100,
    height:100,
    backgroundColor:"orange",
    borderRadius:100,
    justifyContent:"center",
    alignContent:"center",
    alignItems:"center"
  },
  profileText:{
    color:"#fff",
    fontSize:16
  },
  text:{
    marginTop:5,
    fontSize:22,
    color:'purple'
    
  }
})

