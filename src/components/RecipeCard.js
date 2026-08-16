import React, { useRef } from 'react';
import { View, Text, StyleSheet, Image, Pressable, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { getRecipeMetadata } from '../utils/helpers';
import { Ionicons, FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';

export default function RecipeCard({ recipe, onPress }) {
  const { theme } = useTheme();
  const { toggleFavorite, isFavorite } = useApp();
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isFav = isFavorite(recipe.idMeal);
  const metadata = getRecipeMetadata(recipe);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 100,
      friction: 6,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 6,
    }).start();
  };

  const renderSpiceLevel = () => {
    if (metadata.spiceLevel === 0) return null;
    return (
      <View style={styles.spiceContainer}>
        {[...Array(metadata.spiceLevel)].map((_, i) => (
          <MaterialCommunityIcons key={i} name="chili-hot" size={14} color={theme.colors.danger} />
        ))}
      </View>
    );
  };

  const renderDietaryIndicator = () => {
    if (metadata.isJain) {
      return (
        <View style={[styles.dietBadge, { backgroundColor: '#E8F5E9', borderColor: '#4CAF50' }]}>
          <Text style={[styles.dietText, { color: '#4CAF50' }]}>Jain</Text>
        </View>
      );
    }
    if (metadata.isVegan) {
      return (
        <View style={[styles.dietBadge, { backgroundColor: '#E8F5E9', borderColor: '#2E7D32' }]}>
          <Text style={[styles.dietText, { color: '#2E7D32' }]}>Vegan</Text>
        </View>
      );
    }
    if (metadata.isVegetarian) {
      return (
        <View style={[styles.dietBadge, { backgroundColor: '#E8F5E9', borderColor: '#4CAF50' }]}>
          <Text style={[styles.dietText, { color: '#4CAF50' }]}>Veg</Text>
        </View>
      );
    }
    return (
      <View style={[styles.dietBadge, { backgroundColor: '#FFEBEE', borderColor: '#C62828' }]}>
        <Text style={[styles.dietText, { color: '#C62828' }]}>Non-Veg</Text>
      </View>
    );
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, styles.cardWrapper]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.container,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }
        ]}
      >
        {/* Recipe Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: recipe.strMealThumb }} style={styles.image} />
          
          {/* Top Floating Badges */}
          <View style={styles.topFloatingBar}>
            {renderDietaryIndicator()}
            <Pressable
              onPress={() => toggleFavorite(recipe)}
              style={({ pressed }) => [
                styles.favoriteButton,
                { backgroundColor: theme.colors.surface },
                pressed && { opacity: 0.8 }
              ]}
            >
              <Ionicons
                name={isFav ? "heart" : "heart-outline"}
                size={18}
                color={isFav ? theme.colors.primary : theme.colors.textSecondary}
              />
            </Pressable>
          </View>

          {/* Bottom Floating Time Badge */}
          <View style={[styles.timeBadge, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
            <Ionicons name="time-outline" size={12} color="#FFF" />
            <Text style={styles.timeText}>{metadata.cookingTime}m</Text>
          </View>
        </View>

        {/* Content Info */}
        <View style={styles.content}>
          <Text
            numberOfLines={2}
            style={[styles.title, { color: theme.colors.text }]}
          >
            {recipe.strMeal}
          </Text>

          {/* Area / Category */}
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {recipe.strArea || 'Global'} • {recipe.strCategory}
          </Text>

          {/* Specs: Spice Level, Difficulty, Rating */}
          <View style={styles.footer}>
            <View style={styles.specsLeft}>
              {renderSpiceLevel()}
              <View style={[styles.diffBadge, { backgroundColor: theme.colors.card }]}>
                <Text style={[styles.diffText, { color: theme.colors.textSecondary }]}>
                  {metadata.difficulty}
                </Text>
              </View>
            </View>

            {/* Mock/Average Rating */}
            <View style={styles.ratingContainer}>
              <FontAwesome name="star" size={12} color={theme.colors.accent} />
              <Text style={[styles.ratingText, { color: theme.colors.text }]}>
                {(4.0 + (recipe.idMeal % 10) / 10).toFixed(1)}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
    margin: 8,
    borderRadius: 16,
    // Android Shadow
    elevation: 4,
    // iOS Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  container: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 140,
    width: '100%',
    position: 'relative',
    backgroundColor: '#EAEAEA',
  },
  image: {
    height: '100%',
    width: '100%',
  },
  topFloatingBar: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favoriteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  dietBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  dietText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  timeBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  timeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 3,
  },
  content: {
    padding: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    height: 36, // Ensure 2 lines look aligned
  },
  subtitle: {
    fontSize: 11,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#EBEBEB',
    paddingTop: 8,
  },
  specsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  spiceContainer: {
    flexDirection: 'row',
    marginRight: 6,
  },
  diffBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  diffText: {
    fontSize: 10,
    fontWeight: '500',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 3,
  },
});
