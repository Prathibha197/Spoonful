import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Dimensions,
  Animated,
  Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import CookingTimerView from '../components/CookingTimerView';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function CookingModeScreen({ route, navigation }) {
  const { recipeId, mealName, instructions, cookingTime, complexity, spiceLevel } = route.params;
  const { theme } = useTheme();
  const { addCookedDish } = useApp();
  const insets = useSafeAreaInsets();

  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = instructions.length;

  // Track timer visibility toggle
  const [showTimer, setShowTimer] = useState(false);

  // Transition animation for steps
  const slideAnim = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleFinishCooking = () => {
    // Save to Cooked Dishes Journal in global state
    addCookedDish({
      recipeId,
      recipeName: mealName,
      complexity,
      spiceLevel,
      // Provide a mock placeholder or standard asset path until they capture an image
      imageUri: null, 
    });

    Alert.alert(
      'Congratulations! 🎉',
      `You successfully cooked "${mealName}"! It has been added to your cooking journal. Open your Profile to check your badge progress and capture a picture of your dish!`,
      [
        {
          text: 'Great!',
          onPress: () => {
            // Navigate back and go to profile tab
            navigation.navigate('MainTabs', { screen: 'Profile' });
          },
        },
      ]
    );
  };

  const progressPercent = ((currentStep + 1) / totalSteps) * 100;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: Math.max(insets.top, 20) + 10, paddingBottom: insets.bottom + 20 }]}>
      {/* Header bar */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close-outline" size={28} color={theme.colors.text} />
        </Pressable>
        <View style={styles.headerTitleContainer}>
          <Text numberOfLines={1} style={[styles.headerTitle, { color: theme.colors.text }]}>
            Cooking: {mealName}
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
            Step {currentStep + 1} of {totalSteps}
          </Text>
        </View>
        <Pressable
          onPress={() => setShowTimer(!showTimer)}
          style={[
            styles.timerToggle,
            {
              backgroundColor: showTimer ? theme.colors.primary : theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons
            name="stopwatch-outline"
            size={20}
            color={showTimer ? '#FFF' : theme.colors.primary}
          />
        </Pressable>
      </View>

      {/* Progress Bar */}
      <View style={[styles.progressBarBg, { backgroundColor: theme.colors.border }]}>
        <View
          style={[
            styles.progressBarFg,
            { backgroundColor: theme.colors.primary, width: `${progressPercent}%` },
          ]}
        />
      </View>

      {/* Main Content Area */}
      <ScrollView contentContainerStyle={styles.contentScroll} showsVerticalScrollIndicator={false}>
        {/* Animated Timer View */}
        {showTimer && (
          <View style={styles.timerContainer}>
            <CookingTimerView
              initialSeconds={cookingTime * 60}
              onComplete={() => Alert.alert('Timer Finished!', 'Your dish needs attention!')}
            />
          </View>
        )}

        {/* Step Card */}
        <View
          style={[
            styles.stepCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={[styles.stepLabel, { backgroundColor: theme.colors.accentLight }]}>
            <Text style={[styles.stepLabelText, { color: theme.colors.primary }]}>
              Instruction {currentStep + 1}
            </Text>
          </View>

          <Text style={[styles.stepText, { color: theme.colors.text }]}>
            {instructions[currentStep]}
          </Text>
        </View>
      </ScrollView>

      {/* Navigation Buttons Row at Bottom */}
      <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
        <Pressable
          onPress={handlePrev}
          disabled={currentStep === 0}
          style={[
            styles.footerBtn,
            { backgroundColor: theme.colors.card },
            currentStep === 0 && { opacity: 0.4 },
          ]}
        >
          <Ionicons name="arrow-back-outline" size={20} color={theme.colors.text} />
          <Text style={[styles.footerBtnText, { color: theme.colors.text, marginLeft: 6 }]}>
            Back
          </Text>
        </Pressable>

        {currentStep === totalSteps - 1 ? (
          <Pressable
            onPress={handleFinishCooking}
            style={[styles.footerBtn, styles.finishBtn, { backgroundColor: theme.colors.secondary }]}
          >
            <Text style={[styles.footerBtnText, { color: '#FFF', marginRight: 6 }]}>
              Done Cooking!
            </Text>
            <Ionicons name="sparkles" size={20} color="#FFF" />
          </Pressable>
        ) : (
          <Pressable
            onPress={handleNext}
            style={[styles.footerBtn, styles.nextBtn, { backgroundColor: theme.colors.primary }]}
          >
            <Text style={[styles.footerBtnText, { color: '#FFF', marginRight: 6 }]}>
              Next Step
            </Text>
            <Ionicons name="arrow-forward-outline" size={20} color="#FFF" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

// Wrapper for scrolling timer and cards
import { ScrollView } from 'react-native-gesture-handler';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeBtn: {
    padding: 6,
  },
  headerTitleContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  timerToggle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBarBg: {
    height: 4,
    width: '100%',
  },
  progressBarFg: {
    height: '100%',
  },
  contentScroll: {
    padding: 16,
    paddingBottom: 100,
  },
  timerContainer: {
    marginBottom: 16,
  },
  stepCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    minHeight: 280,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    justifyContent: 'flex-start',
  },
  stepLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 20,
  },
  stepLabelText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  stepText: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 30,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    height: 76,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  footerBtn: {
    flex: 1,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  nextBtn: {
    flex: 1.5,
  },
  finishBtn: {
    flex: 1.5,
  },
  footerBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
