import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
//import { Avatar, Bubble, GiftedChat } from 'react-native-gifted-chat';
import { Text,Title } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

//import { chatkitty } from '../chatkitty';
import Loading from '../components/loading';
import { AuthContext } from '../context/authProvider';
import { NotificationContext } from '../context/notificationProvider';


import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';

export default function ChatScreen({ route, navigation }) {
 
  firebase.initializeApp(keys.firebaseConfig);
  const { user } = useContext(AuthContext);
  let currentuserid = user.id;

  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;
  
  
  const { sendNotification } = useContext(NotificationContext);
  const { channel,name,userid,useruid,duserid } = route.params;
  console.log('channel parameters'+name);

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadEarlier, setLoadEarlier] = useState(false);
  const [isLoadingEarlier, setIsLoadingEarlier] = useState(false);
  const [messagePaginator, setMessagePaginator] = useState(null);
  const [typing, setTyping] = useState(null);
  
/*
  useEffect(() => {
    //console.log('user id',user.id);
    //console.log('user id auth',auth.currentUser.idtoken);
    //console.log('user id auth',auth.currentUser);
    readMessage();

    const startChatSessionResult = chatkitty.startChatSession({
      
      channel: channel,
      onMessageReceived: (message) => {  
        console.log('message'+[mapMessage(message)])      
        setMessages((currentMessages) =>
          GiftedChat.append(currentMessages, [mapMessage(message)])        
        );
        
      },
           
      onTypingStarted: (typingUser) => {
        if (typingUser.id !== user.id) {
          setTyping(typingUser);
        }
      },
      onTypingStopped: (typingUser) => {
        if (typingUser.id !== user.id) {
          setTyping(null);
        }
      },
      onParticipantEnteredChat: (participant) => {
        sendNotification({
          title: `${participant.displayName} entered the chat`
        });
      },
      onParticipantLeftChat: (participant) => {
        sendNotification({
          title: `${participant.displayName} left the chat`
        });
      }
    });

    chatkitty
      .listMessages({
        channel: channel
      })
      .then((result) => {
        setMessages(result.paginator.items.map(mapMessage));

        setMessagePaginator(result.paginator);
        setLoadEarlier(result.paginator.hasNextPage);

        setLoading(false);
      });

    return startChatSessionResult.session.end;
  }, [user, channel]);

  async function handleSend(pendingMessages) {
   
    console.log('sending message', userid, useruid);
    gotMessage()
   
    await chatkitty.sendMessage({
      channel: channel,
      body: pendingMessages[0].text
    });
  }

  async function gotMessage() {
    
    let messageno = userid.toString();

    console.log('got message', userid, useruid);

    const db = firebase.firestore();
       db.collection('users/'+useruid+'/sentmessage')
             .doc(messageno)
            .set({
                  message: 1,
                 },{merge:true}); 
        
    
  }

  async function readMessage() {
    
    let messageno = duserid.toString();

    console.log('read message', duserid, currentUserUID);

    const db = firebase.firestore();
       db.collection('users/'+currentUserUID+'/sentmessage')
             .doc(messageno)
            .set({
                  message: 0,
                 },{merge:true}); 
        
    
  }
  async function handleLoadEarlier() {
    if (!messagePaginator.hasNextPage) {
      setLoadEarlier(false);

      return;
    }

    setIsLoadingEarlier(true);

    const nextPaginator = await messagePaginator.nextPage();

    setMessagePaginator(nextPaginator);

    setMessages((currentMessages) =>
      GiftedChat.prepend(currentMessages, nextPaginator.items.map(mapMessage))
    );

    setIsLoadingEarlier(false);
  }

  function handleInputTextChanged(text) {
    chatkitty.sendKeystrokes({
      channel: channel,
      keys: text
    });
  }

  function renderBubble(props) {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          left: {
            backgroundColor: '#d3d3d3'
          }
        }}
      />
    );
  }

  function renderAvatar(props) {
    return (
      <Avatar
        {...props}
        onPressAvatar={(avatarUser) => {
          console.log('avatar id',avatarUser._id,'avatauser',avatarUser )
          chatkitty
            .createChannel({
              type: 'DIRECT',
              members: [{ id: avatarUser._id }]
            })
            .then((result) => {
              navigation.navigate('Chat', { channel: result.channel });
            });
        }}
      />
    );
  }

  function renderFooter() {
    if (typing) {
      return (
        <View style={styles.footer}>
          <Text>{typing.displayName} is typing</Text>
        </View>
      );
    }

    return null;
  }

  if (loading) {
    return <Loading />;
  }
  console.log('messages'+messages)
  return (
    <View style={styles.container}>
    <View style={styles.cardt}>
      <Title style={styles.titleText1}>Chatting with {name}</Title>
      </View>
    <GiftedChat
      messages={messages}
      onSend={handleSend}
      user={mapUser(user)}
      loadEarlier={loadEarlier}
      isLoadingEarlier={isLoadingEarlier}
      onLoadEarlier={handleLoadEarlier}
      onInputTextChanged={handleInputTextChanged}
      renderBubble={renderBubble}
      renderAvatar={renderAvatar}
      renderFooter={renderFooter}
    />
    <StatusBar translucent={true} backgroundColor='transparent' hidden={false}/> 
    </View>
  );
  */
}

function mapMessage(message) {
  return {
    _id: message.id,
    text: message.body,
    createdAt: new Date(message.createdTime),
    user: mapUser(message.user)
  };
}

function mapUser(user) {
  return {
    _id: user.id,
    name: user.displayName,
    avatar: user.displayPictureUrl
  };
}

const styles = StyleSheet.create({
  footer: {
    paddingRight: 10,
    paddingLeft: 10,
    paddingBottom: 5,
  },
  container: {
    backgroundColor: 'transparent',
    flex: 1,   
  },
  titleText1: {
    fontSize: 22,
    marginBottom: 7,
    color:'white',
  },
  cardt: {    
    borderRadius: 45,
    backgroundColor: 'transparent',
    shadowColor: '#5b3a70',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
    padding: 5,
    margin: 2,
    width: '98%',
    alignItems: 'center',
  },
  cardn: {    
    borderRadius: 5,
    backgroundColor: 'transparent',
    shadowColor: '#5b3a70',
    shadowOffset: {
      width: 0,
      height: 4,
    },
  }
});