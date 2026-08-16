import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Vibration } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export default function CookingTimerView({ initialSeconds = 300, onComplete }) {
  const { theme } = useTheme();
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);
  
  // Animation value for pulse
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Track initial changes
  useEffect(() => {
    setSecondsLeft(initialSeconds);
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [initialSeconds]);

  // Pulse animation when running
  useEffect(() => {
    let animation;
    if (isActive) {
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
    } else {
      pulseAnim.setValue(1);
      if (animation) animation.stop();
    }
    return () => {
      if (animation) animation.stop();
    };
  }, [isActive]);

  // Timer tick
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsActive(false);
            handleTimerExpiry();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const handleTimerExpiry = () => {
    Vibration.vibrate([0, 500, 200, 500]); // vibrate pattern
    if (onComplete) onComplete();
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsLeft(initialSeconds);
  };

  const adjustTime = (amount) => {
    setSecondsLeft((prev) => Math.max(0, prev + amount));
  };

  const formatTime = () => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate percentage for progress circle/border representation
  const progressRatio = secondsLeft / initialSeconds;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Step Cooking Timer</Text>

      {/* Progress Circle Visualizer */}
      <View style={styles.timerWrapper}>
        <Animated.View
          style={[
            styles.pulseCircle,
            {
              transform: [{ scale: pulseAnim }],
              borderColor: isActive ? theme.colors.primary : theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <Text style={[styles.timerText, { color: theme.colors.text }]}>{formatTime()}</Text>
          <Text style={[styles.stateText, { color: theme.colors.textSecondary }]}>
            {isActive ? 'ACTIVE' : secondsLeft === 0 ? 'TIME\'S UP!' : 'PAUSED'}
          </Text>
        </Animated.View>
      </View>

      {/* Quick Time Adjusters */}
      <View style={styles.adjustRow}>
        <Pressable
          onPress={() => adjustTime(-60)}
          style={[styles.adjustBtn, { backgroundColor: theme.colors.border }]}
        >
          <Text style={[styles.adjustText, { color: theme.colors.text }]}>-1m</Text>
        </Pressable>
        <Pressable
          onPress={() => adjustTime(-15)}
          style={[styles.adjustBtn, { backgroundColor: theme.colors.border }]}
        >
          <Text style={[styles.adjustText, { color: theme.colors.text }]}>-15s</Text>
        </Pressable>
        <Pressable
          onPress={() => adjustTime(15)}
          style={[styles.adjustBtn, { backgroundColor: theme.colors.border }]}
        >
          <Text style={[styles.adjustText, { color: theme.colors.text }]}>+15s</Text>
        </Pressable>
        <Pressable
          onPress={() => adjustTime(60)}
          style={[styles.adjustBtn, { backgroundColor: theme.colors.border }]}
        >
          <Text style={[styles.adjustText, { color: theme.colors.text }]}>+1m</Text>
        </Pressable>
      </View>

      {/* Primary Action Buttons */}
      <View style={styles.controlsRow}>
        <Pressable
          onPress={resetTimer}
          style={[styles.controlBtn, { backgroundColor: theme.colors.border }]}
        >
          <Ionicons name="reload-outline" size={20} color={theme.colors.text} />
          <Text style={[styles.controlBtnText, { color: theme.colors.text, marginLeft: 4 }]}>Reset</Text>
        </Pressable>

        <Pressable
          onPress={toggleTimer}
          style={[
            styles.controlBtn,
            styles.playBtn,
            { backgroundColor: isActive ? theme.colors.secondary : theme.colors.primary },
          ]}
        >
          <Ionicons
            name={isActive ? 'pause-outline' : 'play-outline'}
            size={22}
            color={theme.colors.white}
          />
          <Text style={[styles.controlBtnText, { color: theme.colors.white, marginLeft: 4 }]}>
            {isActive ? 'Pause' : 'Start'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    width: '100%',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginVertical: 12,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  timerWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
  },
  pulseCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  timerText: {
    fontSize: 28,
    fontWeight: '800',
  },
  stateText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  adjustRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 12,
  },
  adjustBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  adjustText: {
    fontSize: 11,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 6,
  },
  controlBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
  },
  playBtn: {
    flex: 1.5,
  },
  controlBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
