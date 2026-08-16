import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  FlatList,
  ScrollView,
  SafeAreaView,
  Alert,
  Share,
  Dimensions,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp, AVAILABLE_BADGES } from '../context/AppContext';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Ionicons, FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { cookedDishes, badges, updateCookedDishImage, favorites } = useApp();
  const insets = useSafeAreaInsets();

  const handleCaptureImage = async (dishId, dishName) => {
    // Alert options: Take a Photo or Choose from Gallery
    Alert.alert(
      'Upload Dish Photo',
      'Show off your masterpiece! Take a new photo or select from your gallery.',
      [
        { text: 'Take Photo 📸', onPress: () => triggerCamera(dishId) },
        { text: 'Choose from Gallery 🖼️', onPress: () => triggerLibrary(dishId) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const triggerCamera = async (dishId) => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permissions are required to snap dish pictures!');
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        saveLocalPhoto(dishId, result.assets[0].uri);
      }
    } catch (err) {
      console.warn(err);
      Alert.alert('Camera Error', 'Failed to launch the camera.');
    }
  };

  const triggerLibrary = async (dishId) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Media library permissions are required to select pictures!');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        saveLocalPhoto(dishId, result.assets[0].uri);
      }
    } catch (err) {
      console.warn(err);
      Alert.alert('Library Error', 'Failed to select image.');
    }
  };

  const saveLocalPhoto = async (dishId, sourceUri) => {
    try {
      const fileName = `spoonful_dish_${dishId}_${Date.now()}.jpg`;
      const destUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.copyAsync({ from: sourceUri, to: destUri });
      updateCookedDishImage(dishId, destUri);
      Alert.alert('Success 🎉', 'Your dish photo has been updated successfully!');
    } catch (e) {
      console.error(e);
      Alert.alert('Save Error', 'Failed to save photo locally.');
    }
  };

  // Share dish to WhatsApp/Instagram/Native Share
  const handleShareDish = async (dish) => {
    const matchingBadge = AVAILABLE_BADGES.find((b) => badges.includes(b.id));
    const badgeMsg = matchingBadge ? `, and unlocked my "${matchingBadge.name}" badge!` : '!';
    
    try {
      await Share.share({
        message: `Check out my home-cooked masterpiece! I just cooked "${dish.recipeName}" using the Spoonful Recipe app${badgeMsg} 🍳🔥 #SpoonfulCooking #CulinaryMasterpiece`,
        url: dish.imageUri || undefined, // url sharing works natively on iOS/social targets if supported
      });
    } catch (e) {
      console.warn(e);
    }
  };

  const renderJournalItem = ({ item }) => {
    return (
      <View style={[styles.journalCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        {/* Photo view / Capture button */}
        <Pressable
          onPress={() => handleCaptureImage(item.id, item.recipeName)}
          style={[styles.journalImageWrapper, { backgroundColor: theme.colors.card }]}
        >
          {item.imageUri ? (
            <Image source={{ uri: item.imageUri }} style={styles.journalImage} />
          ) : (
            <View style={styles.journalImagePlaceholder}>
              <Ionicons name="camera-outline" size={32} color={theme.colors.primary} />
              <Text style={[styles.placeholderText, { color: theme.colors.textSecondary }]}>
                Capture dish photo
              </Text>
            </View>
          )}
        </Pressable>

        {/* Info detail */}
        <View style={styles.journalInfo}>
          <View style={styles.journalHeaderRow}>
            <Text style={[styles.journalDate, { color: theme.colors.textSecondary }]}>{item.date}</Text>
            <Pressable onPress={() => handleShareDish(item)} style={styles.journalShare}>
              <Ionicons name="share-social-outline" size={16} color={theme.colors.primary} />
              <Text style={[styles.journalShareText, { color: theme.colors.primary }]}>Share</Text>
            </Pressable>
          </View>
          
          <Text numberOfLines={1} style={[styles.journalTitle, { color: theme.colors.text }]}>
            {item.recipeName}
          </Text>

          <View style={styles.journalStatsRow}>
            <View style={[styles.metaBadge, { backgroundColor: theme.colors.border }]}>
              <Text style={[styles.metaBadgeText, { color: theme.colors.text }]}>
                {item.complexity === 1 ? 'Easy' : item.complexity === 3 ? 'Hard' : 'Medium'}
              </Text>
            </View>

            <View style={styles.journalSpice}>
              {item.spiceLevel > 0 ? (
                [...Array(item.spiceLevel)].map((_, i) => (
                  <MaterialCommunityIcons key={i} name="chili-hot" size={12} color={theme.colors.danger} />
                ))
              ) : (
                <Text style={{ fontSize: 9, color: theme.colors.textSecondary }}>Mild</Text>
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top + 15, paddingBottom: insets.bottom + 80 }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* User Card */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarBg, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.avatarText}>🍳</Text>
          </View>
          <Text style={[styles.profileName, { color: theme.colors.text }]}>Chef Spoonful</Text>
          <Text style={[styles.profileBio, { color: theme.colors.textSecondary }]}>
            Mastering recipes, one dish at a time.
          </Text>

          {/* Stats Bar */}
          <View style={[styles.statsBar, { borderColor: theme.colors.border }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>{cookedDishes.length}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Cooked</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>{badges.length}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Badges</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.colors.text }]}>{favorites.length}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Favorites</Text>
            </View>
          </View>
        </View>

        {/* Achievements / Gamified Badges */}
        <View style={styles.badgeSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Unlocked Badges</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.badgesContainer}
          >
            {AVAILABLE_BADGES.map((b) => {
              const isUnlocked = badges.includes(b.id);
              return (
                <View
                  key={b.id}
                  style={[
                    styles.badgeCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: isUnlocked ? theme.colors.primary : theme.colors.border,
                      opacity: isUnlocked ? 1 : 0.45,
                    }
                  ]}
                >
                  <Text style={styles.badgeEmoji}>{b.icon}</Text>
                  <Text numberOfLines={1} style={[styles.badgeName, { color: theme.colors.text }]}>
                    {b.name}
                  </Text>
                  <Text style={[styles.badgeDesc, { color: theme.colors.textSecondary }]}>
                    {b.desc}
                  </Text>
                  
                  {isUnlocked ? (
                    <View style={[styles.statusBadge, { backgroundColor: '#E8F5E9' }]}>
                      <Text style={{ color: '#2E7D32', fontSize: 8, fontWeight: '700' }}>UNLOCKED</Text>
                    </View>
                  ) : (
                    <View style={[styles.statusBadge, { backgroundColor: theme.colors.card }]}>
                      <Text style={{ color: theme.colors.textSecondary, fontSize: 8, fontWeight: '600' }}>
                        {b.criteria}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* Cooking Journal */}
        <View style={styles.journalSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 12 }]}>
            My Cooking Journal ({cookedDishes.length})
          </Text>

          {cookedDishes.length === 0 ? (
            <View style={[styles.emptyJournal, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <MaterialCommunityIcons name="book-open-variant" size={40} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyJournalTitle, { color: theme.colors.text }]}>No entries yet</Text>
              <Text style={[styles.emptyJournalSubtitle, { color: theme.colors.textSecondary }]}>
                Complete a recipe in "Step-by-Step Cooking Mode" to add entries to your journal.
              </Text>
            </View>
          ) : (
            <FlatList
              data={cookedDishes}
              keyExtractor={(item) => item.id}
              renderItem={renderJournalItem}
              scrollEnabled={false} // since it's nested in ScrollView
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: 'center',
    padding: 24,
  },
  avatarBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 3,
  },
  avatarText: {
    fontSize: 40,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '900',
  },
  profileBio: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  divider: {
    width: 1,
    height: 24,
  },
  badgeSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  badgesContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeCard: {
    width: 120,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 146,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  badgeEmoji: {
    fontSize: 28,
  },
  badgeName: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  badgeDesc: {
    fontSize: 9,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 11,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 8,
  },
  journalSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  emptyJournal: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyJournalTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10,
  },
  emptyJournalSubtitle: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 15,
  },
  journalCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
    flexDirection: 'row',
    height: 110,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  journalImageWrapper: {
    width: 110,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#F0F0F0',
  },
  journalImage: {
    width: '100%',
    height: '100%',
  },
  journalImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  placeholderText: {
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  journalInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  journalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  journalDate: {
    fontSize: 9,
    fontWeight: '600',
  },
  journalShare: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 2,
  },
  journalShareText: {
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 3,
  },
  journalTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  journalStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  metaBadgeText: {
    fontSize: 9,
    fontWeight: '600',
  },
  journalSpice: {
    flexDirection: 'row',
  },
});
