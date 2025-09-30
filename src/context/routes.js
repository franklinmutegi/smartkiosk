import { NavigationContainer,createNavigationContainerRef } from '@react-navigation/native';
import React, { useContext, useState, useEffect } from 'react';

//import { chatkitty } from '../chatkitty';
import Loading from '../components/loading';

import AuthStack from './authStack';
import { AuthContext } from './authProvider';
import WelcomeStack from './welcomeStack';

const navigationRef = createNavigationContainerRef();

export function navigate(name, params) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
}
export default function Routes() {
  const { user, setUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

   return (
    <NavigationContainer ref={navigationRef}>
       <AuthStack />
    </NavigationContainer>
  );
  
 // const { user1 } = useContext(AuthContext);
 // let currentUsers = null;
/*
  useEffect(() => {
   
    return chatkitty.onCurrentUserChanged((currentUser) => {

      setUser(currentUser);
      //currentUsers = currentUser;

    // console.log('user1',user);
    //  console.log('user2',currentUsers);

      if (initializing) {
        setInitializing(false);
      }
    
      setLoading(false);
     
    });
    
  }, [initializing, setUser]);

  if (loading) {
    return <Loading />;
  }  
 if (user==null){
  return (
    <NavigationContainer>
       <AuthStack />
    </NavigationContainer>
  );
 }
 if (user!=null){
  return (
    <NavigationContainer>
       <WelcomeStack />
    </NavigationContainer>
  );
 }
 return (
    <NavigationContainer>
      {user? <WelcomeStack /> : <AuthStack />}
    </NavigationContainer>
  );*/
}