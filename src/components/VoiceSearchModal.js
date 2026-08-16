import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Animated,
  Vibration,
  Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { SpeechRecognition } from 'expo-speech-recognition';

export default function VoiceSearchModal({ visible, onClose, onSearch }) {
  const { theme } = useTheme();
  const [isListening, setIsListening] = useState(false);
  const [speechText, setSpeechText] = useState('');
  const [statusText, setStatusText] = useState('Tap the mic to start');
  const [isNativeAvailable, setIsNativeAvailable] = useState(false);
  const [fallbackTimer, setFallbackTimer] = useState(null);

  // Sound wave ripple animation values
  const ripple1 = useRef(new Animated.Value(1)).current;
  const ripple2 = useRef(new Animated.Value(1)).current;
  const rippleOpacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    // Check if Speech Recognition is supported on this device/emulator
    const checkAvailability = async () => {
      try {
        const available = await SpeechRecognition.isAvailableAsync();
        setIsNativeAvailable(available);
      } catch (err) {
        console.warn('SpeechRecognition availability check failed:', err);
        setIsNativeAvailable(false);
      }
    };
    if (visible) {
      checkAvailability();
    }
  }, [visible]);

  // Handle ripple animations when listening
  useEffect(() => {
    let anim;
    if (isListening) {
      ripple1.setValue(1);
      ripple2.setValue(1);
      rippleOpacity.setValue(0.5);

      anim = Animated.loop(
        Animated.parallel([
          Animated.timing(ripple1, {
            toValue: 2.2,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(400),
            Animated.timing(ripple2, {
              toValue: 1.8,
              duration: 1100,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(rippleOpacity, {
              toValue: 0.1,
              duration: 1200,
              useNativeDriver: true,
            }),
            Animated.timing(rippleOpacity, {
              toValue: 0.5,
              duration: 300,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
      anim.start();
    } else {
      ripple1.setValue(1);
      ripple2.setValue(1);
      rippleOpacity.setValue(0);
      if (anim) anim.stop();
    }

    return () => {
      if (anim) anim.stop();
    };
  }, [isListening]);

  // Clean up timers on close
  useEffect(() => {
    return () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [fallbackTimer]);

  const startListening = async () => {
    // Reset states
    setSpeechText('');
    setStatusText('Listening...');
    setIsListening(true);
    Vibration.vibrate(100);

    // If native speech recognition is available, run it
    if (isNativeAvailable) {
      try {
        // Request Permissions
        const permResult = await SpeechRecognition.requestPermissionAsync();
        if (!permResult.granted) {
          setStatusText('Permission denied. Using fallback voice input...');
          startFallbackVoiceInput();
          return;
        }

        SpeechRecognition.start({
          lang: 'en-US',
          onStart: () => {
            setStatusText('Listening closely...');
          },
          onResult: (event) => {
            const resultText = event.results[0]?.transcript || '';
            setSpeechText(resultText);
            setStatusText('Thinking...');
          },
          onError: (event) => {
            console.warn('Speech Recognition native error: ', event.error);
            // Fallback automatically if native recognition errors out (common in emulators)
            startFallbackVoiceInput();
          },
          onEnd: () => {
            setIsListening(false);
          },
        });
      } catch (err) {
        console.warn('Native speech recognition trigger failed:', err);
        startFallbackVoiceInput();
      }
    } else {
      // Fallback method
      startFallbackVoiceInput();
    }
  };

  const stopListening = async () => {
    setIsListening(false);
    if (isNativeAvailable) {
      try {
        await SpeechRecognition.stop();
      } catch (e) {
        console.warn(e);
      }
    }
    if (fallbackTimer) clearTimeout(fallbackTimer);
  };

  // Fallback simulator for emulators or denied permissions
  const startFallbackVoiceInput = () => {
    setStatusText('Listening... (Simulator Active)');
    
    // Simulates speaking after 2.5 seconds
    const mockPhrases = [
      'Show me recipes with carrots',
      'Chicken curry',
      'Vegetarian soup',
      'Gluten free chocolate dessert',
      'Healthy salad',
      'Italian pasta',
    ];
    const chosenPhrase = mockPhrases[Math.floor(Math.random() * mockPhrases.length)];

    const timer = setTimeout(() => {
      setIsListening(false);
      setSpeechText(chosenPhrase);
      setStatusText('Understood!');
      Vibration.vibrate(100);
    }, 2500);

    setFallbackTimer(timer);
  };

  const handleApplySearch = () => {
    if (speechText.trim()) {
      onSearch(speechText);
      onClose();
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.85)' }]}>
        {/* Close Button */}
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <Ionicons name="close-outline" size={32} color="#FFF" />
        </Pressable>

        <View style={styles.container}>
          {/* Header */}
          <Text style={styles.headerText}>Voice Search</Text>
          <Text style={[styles.statusText, { color: theme.colors.textSecondary }]}>
            {statusText}
          </Text>

          {/* Voice Input Circle Area */}
          <View style={styles.micAreaContainer}>
            {/* Animated Ripples */}
            {isListening && (
              <>
                <Animated.View
                  style={[
                    styles.ripple,
                    {
                      borderColor: theme.colors.primary,
                      transform: [{ scale: ripple1 }],
                      opacity: rippleOpacity,
                    },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.ripple,
                    {
                      borderColor: theme.colors.primary,
                      transform: [{ scale: ripple2 }],
                      opacity: rippleOpacity,
                    },
                  ]}
                />
              </>
            )}

            {/* Mic Toggle Button */}
            <Pressable
              onPress={isListening ? stopListening : startListening}
              style={[
                styles.micBtn,
                { backgroundColor: isListening ? theme.colors.secondary : theme.colors.primary },
              ]}
            >
              <Ionicons
                name={isListening ? 'mic-sharp' : 'mic-outline'}
                size={40}
                color="#FFF"
              />
            </Pressable>
          </View>

          {/* Speech Transcript Output Area */}
          <View style={[styles.textBlock, { borderColor: theme.colors.border }]}>
            {speechText ? (
              <Text style={[styles.recognizedText, { color: theme.colors.text }]}>
                "{speechText}"
              </Text>
            ) : (
              <Text style={[styles.placeholderText, { color: theme.colors.textSecondary }]}>
                Try saying: "Show me recipes with carrots"
              </Text>
            )}
          </View>

          {/* Action Row */}
          {speechText ? (
            <Pressable
              onPress={handleApplySearch}
              style={[styles.searchBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={styles.searchBtnText}>Search Recipe</Text>
              <Ionicons name="arrow-forward-outline" size={18} color="#FFF" style={{ marginLeft: 6 }} />
            </Pressable>
          ) : (
            /* Quick Spoken suggestions */
            <View style={styles.suggestRow}>
              <Text style={[styles.suggestTitle, { color: theme.colors.textSecondary }]}>Or tap to speak:</Text>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => {
                    setSpeechText('Carrots');
                    setStatusText('Command chosen');
                  }}
                  style={[styles.chip, { backgroundColor: theme.colors.card }]}
                >
                  <Text style={[styles.chipText, { color: theme.colors.text }]}>"Carrots"</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setSpeechText('Gluten free dessert');
                    setStatusText('Command chosen');
                  }}
                  style={[styles.chip, { backgroundColor: theme.colors.card }]}
                >
                  <Text style={[styles.chipText, { color: theme.colors.text }]}>"Gluten-free"</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setSpeechText('Spicy Chicken');
                    setStatusText('Command chosen');
                  }}
                  style={[styles.chip, { backgroundColor: theme.colors.card }]}
                >
                  <Text style={[styles.chipText, { color: theme.colors.text }]}>"Spicy Chicken"</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 50,
    right: 24,
    padding: 8,
  },
  container: {
    width: '85%',
    alignItems: 'center',
    padding: 24,
  },
  headerText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 40,
  },
  micAreaContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 40,
  },
  micBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  ripple: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    zIndex: 1,
  },
  textBlock: {
    width: '100%',
    minHeight: 80,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: 30,
  },
  recognizedText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  placeholderText: {
    fontSize: 14,
    textAlign: 'center',
  },
  searchBtn: {
    flexDirection: 'row',
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  searchBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  suggestRow: {
    alignItems: 'center',
  },
  suggestTitle: {
    fontSize: 12,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginHorizontal: 4,
    marginVertical: 4,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
