import React, { useState,useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Title } from 'react-native-paper';

import { chatkitty } from '../chatkitty';
import FormButton from '../components/formButton';
import FormInput from '../components/formInput';

import { AuthContext } from '../context/authProvider';

export default function CreateChannelScreen({ navigation }) {
  const [channelName, setChannelName] = useState('');
  const [currentUserid,setCurrentUserid] = useState('');
  const { user } = useContext(AuthContext);

  function handleButtonPress() {
    if (channelName.length > 0) {
     
      chatkitty
        .createChannel({
          type: 'PUBLIC',
          name: channelName
        })
        .then(() => navigation.navigate('Home'));
    }
  }

  async function getChannel() {
    await chatkitty.retrieveChannel(227959).then(async (result) => {
   
      console.log(result)

      if(result.succeeded){
      const channel=(result.channel);

     const results = await chatkitty.joinChannel({ channel: channel });
    
            console.log(channel)
          navigation.navigate('Chat', { channel: result.channel, name:'Transporters' });
        }
      
      if(result.failed){
        console.log(result.error)
      }
  })
  }

  function handleStartChat() {
    let user2id = user.id;
      
    if (channelName.length > 0) {
      
      chatkitty
            .createChannel({
              type: 'DIRECT',
             members: [{ id:user2id  }],
              name: channelName
            })
            .then((result) => {
              navigation.navigate('Chat', { channel: result.channel });
            });
    }
  }
  return (
    <View style={styles.rootContainer}>
      <View style={styles.closeButtonContainer}>
        <IconButton
          icon='close-circle'
          size={36}
          iconColor='#5b3a70'
          onPress={() => navigation.goBack()}
        />
      </View>
      <View style={styles.innerContainer}>
        <Title style={styles.title}>Create a new channel</Title>
        <FormInput
          labelName='Channel Name'
          value={channelName}
          onChangeText={(text) => setChannelName(text)}
          clearButtonMode='while-editing'
        />
        <FormButton
          title='Create'
          modeValue='contained'
          labelStyle={styles.buttonLabel}
          onPress={() => handleButtonPress()}
          disabled={channelName.length === 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1
  },
  closeButtonContainer: {
    position: 'absolute',
    top: 30,
    right: 0,
    zIndex: 1
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 24,
    marginBottom: 10
  },
  buttonLabel: {
    fontSize: 22
  }
});