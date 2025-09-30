import React, { useContext,useEffect, useState,useRef} from 'react';
import { FlatList,SafeAreaView, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform, StatusBar } from 'react-native';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

import firebase from 'firebase/compat/app';
import "firebase/compat/firestore";
import keys from '../context/keys';
import { auth, app } from '../firebase';
import { AuthContext } from '../context/authProvider';

export default function CreateShoppingList() {

  firebase.initializeApp(keys.firebaseConfig);
  const db = firebase.firestore();
  let currentUserUID = auth.currentUser.uid;
  let currentUser = auth.currentUser;  
  const { user,setUser } = useContext(AuthContext);
  const userstring = currentUserUID.toString();

  const [recording, setRecording] = useState(null);
  const [status, setStatus] = useState('Idle');
  //const [userstring, setUserstring] = useState("user_example_id");  // Replace with actual user ID
  const [shoppingList, setShoppingList] = useState([]);
  const scrollViewRef = useRef();

  const recordingOptions = {
    android: {
      extension: '.m4a',
      outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
      audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
      sampleRate: 16000,
      numberOfChannels: 1,
      bitRate: 128000,
    },
    ios: {
      extension: '.caf',
      audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
      sampleRate: 16000,
      numberOfChannels: 1,
      bitRate: 128000,
      linearPCMBitDepth: 16,
      linearPCMIsBigEndian: false,
      linearPCMIsFloat: false,
    },
  };

  async function startRecording() {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(recordingOptions);
      setRecording(recording);
      setStatus('Recording...');
    } catch (err) {
      console.error('Failed to start recording', err);
      setStatus('Error starting recording');
    }
  }

  async function stopRecording() {
    try {
      setStatus('Stopping...');
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);
      setStatus('Transcribing...');

      const audioBase64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Manually make a fetch request to the Firebase function endpoint
      const response = await fetch('https://us-central1-chatkitty-232a7.cloudfunctions.net/transcribeAudioTwo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ audioBase64 }),
      });

      if (!response.ok) {
        throw new Error('Failed to transcribe');
      }

      const result = await response.json();
      const transcript = result.transcript;

      if (transcript) {
        setStatus('Transcribed');
        console.log(transcript)
        const itemsArray = parseTranscriptToItems(transcript);
        setShoppingList(itemsArray);
        await saveToFirestore(itemsArray);  // Save the result to Firestore
      } else {
        setStatus('Empty Transcript');
      }
    } catch (error) {
      console.error('Transcription error:', error);
      setStatus('Failed to transcribe');
    }
  }

  // Function to parse the transcript into an array of items (no validation)
  const parseTranscriptToItems = (transcript) => {
    const parsedItems = transcript
      .toLowerCase()
      .split(/\s*,\s*|\s+/)  // Split on commas or spaces
      .map(item => item.trim())
      .filter(item => item.length > 0);
  
    const uniqueItems = Array.from(new Set(parsedItems));
  
    if (uniqueItems.length === 0) {
      throw new Error('No valid items found in transcript. Nothing to save.');
    }
  
    return uniqueItems;
  };
  
  // Function to save the shopping list to Firestore
  const saveToFirestore = async (itemsArray) => {
    try {
      await setDoc(doc(db, `systemsmartkiosk/${userstring}/sales/online/shoppinglist`, 'shoppinglist'), {
        items: itemsArray,
        timestamp: new Date().toISOString(),
      });
      console.log("Shopping list saved to Firestore:", itemsArray);
    } catch (error) {
      console.error('Error saving shopping list to Firestore:', error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Status */}
        <Text style={styles.statusText}>{status}</Text>

        {/* Recording Controls */}
        <TouchableOpacity
          style={styles.recordButton}
          onPress={recording ? stopRecording : startRecording}
        >
          <Text style={styles.recordButtonText}>
            {recording ? 'Stop Recording' : 'Start Recording'}
          </Text>
        </TouchableOpacity>

        {status === 'Transcribing...' && <ActivityIndicator size="small" color="#666" style={{ marginVertical: 10 }} />}
            
        <Text style={styles.listTitle}>Shopping List</Text>
          <FlatList
              data={shoppingList}
              keyExtractor={(item, index) => index.toString()}
               renderItem={({ item }) => (
              <View style={styles.listItem}>
          <Text style={styles.listItemText}>{item}</Text>
    </View>
  )}
  contentContainerStyle={styles.listContainer}
/>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButton: {
    backgroundColor: '#FFA500',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 10,
  },
  recordButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  statusText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
  listTitle: {
  fontSize: 18,
  fontWeight: 'bold',
  marginTop: 20,
  marginBottom: 10,
  textAlign: 'center',
  color: '#333',
},
listContainer: {
  paddingBottom: 30,
},
listItem: {
  backgroundColor: '#f1f1f1',
  padding: 12,
  marginVertical: 4,
  marginHorizontal: 20,
  borderRadius: 10,
},
listItemText: {
  fontSize: 16,
  color: '#333',
},
});
