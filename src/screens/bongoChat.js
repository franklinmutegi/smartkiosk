import React, { useState, useRef } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Platform, StatusBar } from 'react-native';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { initializeApp, getApps, getApp } from 'firebase/app';
import Constants from "expo-constants";

const { huggingface_token } = Constants.expoConfig.extra;

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyD8vYy9ygn3qLyfN4OIZjXma01W3Y0Pmjc",
  authDomain: "chatkitty-232a7.firebaseapp.com",
  projectId: "chatkitty-232a7",
  storageBucket: "chatkitty-232a7.appspot.com",
  messagingSenderId: "727953292166",
  appId: "1:727953292166:android:2cbf30bd3b583383da8a07",
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// HuggingFace API info
const HUGGINGFACE_CHAT_API_URL = 'https://router.huggingface.co/together/v1/chat/completions';
const HUGGINGFACE_API_TOKEN = huggingface_token;

export default function BongoChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! How can I help you today?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(null);
  const [status, setStatus] = useState('Idle');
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
        setInputText(transcript);
        setStatus('Transcribed');
        await sendMessage(transcript);  // Automatically send the transcript
      } else {
        setStatus('Empty Transcript');
      }
    } catch (error) {
      console.error('Transcription error:', error);
      setStatus('Failed to transcribe');
    }
  }

  const sendMessage = async (text = inputText) => {
    if (!text.trim()) return;

    const userMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch(HUGGINGFACE_CHAT_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HUGGINGFACE_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'meta-llama/Llama-3-70b-chat-hf',
          messages: [...messages, userMessage],
          temperature: 0.5,
          max_tokens: 2048,
          top_p: 0.7,
          stream: false,
        }),
      });

      const data = await response.json();
      const botReply = data?.choices?.[0]?.message?.content || 'No response';
      console.log(data.error)
      setMessages(prev => [...prev, { role: 'assistant', content: botReply }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error.message}` }]);
    } finally {
      setLoading(false);
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          ref={scrollViewRef}
        >
          {messages.map((msg, index) => (
            <View
              key={index}
              style={msg.role === 'user' ? styles.userMessage : styles.assistantMessage}
            >
              <Text style={styles.messageText}>{msg.content}</Text>
            </View>
          ))}
          {loading && <ActivityIndicator size="small" color="#666" style={{ marginVertical: 10 }} />}
        </ScrollView>

        {/* Controls */}
        <View style={styles.controls}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type a message or record..."
              multiline
              placeholderTextColor="#888"
            />
            <TouchableOpacity style={styles.sendButton} onPress={() => sendMessage()}>
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.recordButton}
            onPress={recording ? stopRecording : startRecording}
          >
            <Text style={styles.recordButtonText}>
              {recording ? 'Stop Recording' : 'Start Recording'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.statusText}>{status}</Text>
        </View>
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
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 10,
  },
  messagesContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#DCF8C6',
    borderRadius: 15,
    marginVertical: 5,
    padding: 10,
    maxWidth: '75%',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F0F0',
    borderRadius: 15,
    marginVertical: 5,
    padding: 10,
    maxWidth: '75%',
  },
  messageText: {
    fontSize: 16,
  },
  controls: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: '#eee',
    borderRadius: 20,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  sendButtonText: {
    color: 'white',
    fontWeight: 'bold',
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
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
  },
});
