import { useEffect, useState } from 'react';
import {
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Hardcoded data for Day 1 UI testing
const PREFERENCES = ['All', 'Under 15m', 'Vegan', 'High Protein', 'Gluten-Free', 'Spicy'];

const DUMMY_RECIPES = [
  { id: '1', title: 'Spicy Garlic Pasta', time: '15 Min', image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&q=80&w=400' },
  { id: '2', title: 'Vegan Buddha Bowl', time: '20 Min', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=400' },
  { id: '3', title: 'Grilled Lemon Chicken', time: '30 Min', image: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&q=80&w=400' },
];

export default function HomeScreen() {
  const [greeting, setGreeting] = useState('');
  const [activePreference, setActivePreference] = useState('All');

  // Dynamic Greeting Logic based on device time
  useEffect(() => {
    const currentHour = new Date().getHours();
    if (currentHour < 12) setGreeting('Good Morning');
    else if (currentHour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Individual Recipe Card Component
  const renderRecipeCard = ({ item }) => (
    <TouchableOpacity style={styles.cardContainer} activeOpacity={0.8}>
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <View style={styles.cardTextContainer}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.cardTime}>⏱️ {item.time}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      {/* 1. Dynamic Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>{greeting}, Chef! 👨‍🍳</Text>
        <Text style={styles.subGreeting}>What are we cooking today?</Text>
      </View>

      {/* 2. Quick Start Preferences (Horizontal Scroll) */}
      <View style={styles.preferencesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {PREFERENCES.map((pref, index) => (
            <TouchableOpacity 
              key={index} 
              style={[
                styles.preferenceChip, 
                activePreference === pref && styles.activeChip
              ]}
              onPress={() => setActivePreference(pref)}
            >
              <Text style={[
                styles.chipText,
                activePreference === pref && styles.activeChipText
              ]}>
                {pref}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 3. Main Recipe Feed */}
      <View style={styles.feedContainer}>
        <Text style={styles.feedTitle}>Trending Recipes</Text>
        <FlatList
          data={DUMMY_RECIPES}
          keyExtractor={(item) => item.id}
          renderItem={renderRecipeCard}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2B2D42',
  },
  subGreeting: {
    fontSize: 16,
    color: '#8D99AE',
    marginTop: 5,
  },
  preferencesContainer: {
    paddingLeft: 20,
    marginBottom: 20,
  },
  preferenceChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#EDF2F4',
    elevation: 2, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  activeChip: {
    backgroundColor: '#E63946', // Vibrant food red
    borderColor: '#E63946',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8D99AE',
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  feedContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  feedTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2B2D42',
    marginBottom: 15,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#EDF2F4', // Placeholder color while loading
  },
  cardTextContainer: {
    padding: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2B2D42',
    marginBottom: 5,
  },
  cardTime: {
    fontSize: 14,
    color: '#8D99AE',
    fontWeight: '500',
  }
});