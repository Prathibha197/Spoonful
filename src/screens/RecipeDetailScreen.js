import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  ActivityIndicator,
  TextInput,
  Share,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { getRecipeDetails } from '../utils/api';
import { getRecipeMetadata, parseIngredients, scaleQuantity } from '../utils/helpers';
import { Ionicons, FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function RecipeDetailScreen({ route, navigation }) {
  const { recipeId, mealName } = route.params;
  const { theme } = useTheme();
  const {
    isFavorite,
    toggleFavorite,
    addToShoppingList,
    reviews,
    addReview
  } = useApp();
  const insets = useSafeAreaInsets();

  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [servings, setServings] = useState(2); // Default to 2 servings

  // Review input state
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const details = await getRecipeDetails(recipeId);
        setMeal(details);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [recipeId]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 12, color: theme.colors.textSecondary }}>Assembling ingredients...</Text>
      </View>
    );
  }

  if (!meal) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: 'bold' }}>Recipe not found</Text>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.backBtnText, { backgroundColor: theme.colors.primary }]}
        >
          <Text style={{ color: '#FFF' }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const isFav = isFavorite(meal.idMeal);
  const metadata = getRecipeMetadata(meal);
  const rawIngredients = parseIngredients(meal);

  // Scale ratio: base recipe is calibrated for 2 servings
  const scaleRatio = servings / 2;

  // Add individual ingredient to shopping list
  const handleAddSingleToShopping = (ing) => {
    const scaledAmount = scaleQuantity(ing.amount, scaleRatio);
    addToShoppingList([{
      name: ing.name,
      amount: scaledAmount,
      recipeName: meal.strMeal
    }]);
    Alert.alert('Shopping List Updated', `Added ${ing.name} to your grocery list!`);
  };

  // Add all ingredients to shopping list
  const handleAddAllToShopping = () => {
    const itemsToAdd = rawIngredients.map(ing => ({
      name: ing.name,
      amount: scaleQuantity(ing.amount, scaleRatio),
      recipeName: meal.strMeal
    }));
    addToShoppingList(itemsToAdd);
    Alert.alert('Shopping List Updated', `Added all ${rawIngredients.length} ingredients to your grocery list!`);
  };

  // Native share option
  const handleShare = async () => {
    try {
      const result = await Share.share({
        message: `Check out this delicious recipe for "${meal.strMeal}" on Spoonful! \nCategory: ${meal.strCategory}\nInstructions: ${metadata.parsedInstructions.slice(0,2).join(' ')}... \nDownload Spoonful App to see more!`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  // Submit Review
  const handleSubmitReview = () => {
    if (!commentInput.trim()) {
      Alert.alert('Empty Review', 'Please enter a brief comment about the recipe!');
      return;
    }
    addReview(meal.idMeal, ratingInput, commentInput);
    setCommentInput('');
    Alert.alert('Review Added', 'Thank you for your rating!');
  };

  // Get locally stored reviews + mock reviews for display variety
  const recipeReviews = reviews[meal.idMeal] || [];
  const defaultReviews = [
    { rating: 5, comment: 'Tried this and it came out perfectly! Highly recommended.', date: 'Aug 2, 2026', author: 'Chef Clara' },
    { rating: 4, comment: 'Very easy instructions, scaled it up for 6 people and it worked great.', date: 'Jul 29, 2026', author: 'Mark S.' }
  ];
  const allReviews = [...recipeReviews, ...defaultReviews];

  const renderDietaryIndicator = () => {
    if (metadata.isJain) return 'Jain Vegetrian (No Root Veg)';
    if (metadata.isVegan) return 'Vegan 🌱';
    if (metadata.isVegetarian) return 'Vegetarian 🥗';
    return 'Non-Vegetarian 🥩';
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingBottom: insets.bottom }}>
      {/* Detail Navbar Overlays */}
      <View style={[styles.floatingNav, { top: Math.max(insets.top, 20) + 10 }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.floatingNavBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
        >
          <Ionicons name="arrow-back" size={22} color="#FFF" />
        </Pressable>

        <View style={styles.floatingNavRight}>
          <Pressable
            onPress={handleShare}
            style={[styles.floatingNavBtn, { backgroundColor: 'rgba(0,0,0,0.5)', marginRight: 10 }]}
          >
            <Ionicons name="share-social-outline" size={20} color="#FFF" />
          </Pressable>

          <Pressable
            onPress={() => toggleFavorite(meal)}
            style={[styles.floatingNavBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
          >
            <Ionicons name={isFav ? "heart" : "heart-outline"} size={22} color={isFav ? theme.colors.primary : "#FFF"} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Parallax Hero Image */}
        <Image source={{ uri: meal.strMealThumb }} style={styles.heroImage} />

        {/* Recipe Info Header Card */}
        <View style={[styles.infoCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          
          {/* Dietary, Time & Category Badges */}
          <View style={styles.tagRow}>
            <View style={[styles.badge, { backgroundColor: theme.colors.accentLight }]}>
              <Text style={[styles.badgeText, { color: theme.colors.primary }]}>{meal.strCategory}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: theme.colors.border }]}>
              <Text style={[styles.badgeText, { color: theme.colors.text }]}>{meal.strArea || 'Global'}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: metadata.isVegetarian ? '#E8F5E9' : '#FFEBEE' }]}>
              <Text style={[styles.badgeText, { color: metadata.isVegetarian ? '#2E7D32' : '#C62828' }]}>
                {renderDietaryIndicator()}
              </Text>
            </View>
          </View>

          {/* Title */}
          <Text style={[styles.recipeTitle, { color: theme.colors.text }]}>{meal.strMeal}</Text>

          {/* Cooking Time / Spice / Difficulty row */}
          <View style={styles.metaInfoRow}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color={theme.colors.primary} />
              <Text style={[styles.metaText, { color: theme.colors.text }]}>{metadata.cookingTime} mins</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name="speedometer" size={16} color={theme.colors.secondary} />
              <Text style={[styles.metaText, { color: theme.colors.text }]}>{metadata.difficulty}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.metaItem}>
              <Text style={[styles.metaText, { color: theme.colors.text }]}>Spice: </Text>
              {metadata.spiceLevel === 0 ? (
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>Mild</Text>
              ) : (
                <View style={{ flexDirection: 'row' }}>
                  {[...Array(metadata.spiceLevel)].map((_, i) => (
                    <MaterialCommunityIcons key={i} name="chili-hot" size={14} color={theme.colors.danger} />
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Serving Adjuster Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <View style={styles.servingsHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Ingredients</Text>
              <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
                Amounts scale dynamically
              </Text>
            </View>
            <View style={[styles.servingsSelector, { borderColor: theme.colors.border }]}>
              <Pressable
                onPress={() => setServings(s => Math.max(1, s - 1))}
                style={[styles.servingBtn, { borderRightWidth: 1, borderRightColor: theme.colors.border }]}
              >
                <Ionicons name="remove" size={18} color={theme.colors.text} />
              </Pressable>
              <Text style={[styles.servingsText, { color: theme.colors.text }]}>{servings} servings</Text>
              <Pressable
                onPress={() => setServings(s => s + 1)}
                style={[styles.servingBtn, { borderLeftWidth: 1, borderLeftColor: theme.colors.border }]}
              >
                <Ionicons name="add" size={18} color={theme.colors.text} />
              </Pressable>
            </View>
          </View>

          {/* Quick Add all ingredients */}
          <Pressable
            onPress={handleAddAllToShopping}
            style={[styles.addAllShoppingBtn, { backgroundColor: theme.colors.accentLight }]}
          >
            <Ionicons name="cart-outline" size={18} color={theme.colors.primary} />
            <Text style={[styles.addAllShoppingText, { color: theme.colors.primary }]}>
              Add All to Shopping List
            </Text>
          </Pressable>

          {/* Ingredients List */}
          <View style={styles.ingredientsList}>
            {rawIngredients.map((ing, index) => {
              const scaledAmount = scaleQuantity(ing.amount, scaleRatio);
              return (
                <View
                  key={index}
                  style={[styles.ingredientRow, { borderBottomColor: theme.colors.border }]}
                >
                  <View style={styles.ingredientLeft}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={theme.colors.secondary} style={{ marginRight: 8 }} />
                    <Text style={[styles.ingredientName, { color: theme.colors.text }]}>{ing.name}</Text>
                  </View>
                  <View style={styles.ingredientRight}>
                    <Text style={[styles.ingredientAmount, { color: theme.colors.textSecondary }]}>
                      {scaledAmount}
                    </Text>
                    <Pressable
                      onPress={() => handleAddSingleToShopping(ing)}
                      style={styles.addSingleIngBtn}
                    >
                      <Ionicons name="add" size={16} color={theme.colors.primary} />
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Stepwise Instructions Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Instructions</Text>
          <View style={{ marginTop: 12 }}>
            {metadata.parsedInstructions.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={[styles.stepNumberCircle, { backgroundColor: theme.colors.primary }]}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: theme.colors.text }]}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Reviews and Ratings Section */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, marginBottom: 120 }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Community Reviews</Text>
          
          {/* Write a review */}
          <View style={[styles.reviewBox, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.reviewBoxTitle, { color: theme.colors.text }]}>Write a Review</Text>
            
            {/* Rating Stars Input */}
            <View style={styles.starsInputRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable key={star} onPress={() => setRatingInput(star)} style={{ padding: 4 }}>
                  <FontAwesome
                    name={star <= ratingInput ? 'star' : 'star-o'}
                    size={24}
                    color={theme.colors.accent}
                  />
                </Pressable>
              ))}
            </View>

            <TextInput
              style={[styles.reviewInput, { color: theme.colors.text, borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}
              placeholder="Share your culinary experience cooking this dish..."
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              numberOfLines={3}
              value={commentInput}
              onChangeText={setCommentInput}
            />

            <Pressable
              onPress={handleSubmitReview}
              style={[styles.submitReviewBtn, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={styles.submitReviewText}>Submit Review</Text>
            </Pressable>
          </View>

          {/* List Reviews */}
          <View style={{ marginTop: 16 }}>
            {allReviews.map((rev, index) => (
              <View key={index} style={[styles.reviewRow, { borderBottomColor: theme.colors.border }]}>
                <View style={styles.reviewHeader}>
                  <Text style={[styles.reviewAuthor, { color: theme.colors.text }]}>{rev.author}</Text>
                  <Text style={styles.reviewDate}>{rev.date}</Text>
                </View>
                <View style={styles.ratingStars}>
                  {[...Array(5)].map((_, i) => (
                    <FontAwesome
                      key={i}
                      name={i < rev.rating ? 'star' : 'star-o'}
                      size={10}
                      color={theme.colors.accent}
                      style={{ marginRight: 2 }}
                    />
                  ))}
                </View>
                <Text style={[styles.reviewComment, { color: theme.colors.textSecondary }]}>
                  {rev.comment}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Floating Action Button for Step-by-Step cooking */}
      <View style={styles.fabContainer}>
        <Pressable
          onPress={() =>
            navigation.navigate('CookingMode', {
              recipeId: meal.idMeal,
              mealName: meal.strMeal,
              instructions: metadata.parsedInstructions,
              cookingTime: metadata.cookingTime,
              complexity: metadata.complexity,
              spiceLevel: metadata.spiceLevel
            })
          }
          style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        >
          <Ionicons name="flame" size={22} color="#FFF" />
          <Text style={styles.fabText}>Start Cooking Step-by-Step</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  scrollContainer: {
    paddingBottom: 40,
  },
  heroImage: {
    width: width,
    height: 280,
    backgroundColor: '#CCC',
  },
  floatingNav: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 99,
  },
  floatingNavBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingNavRight: {
    flexDirection: 'row',
  },
  infoCard: {
    marginHorizontal: 16,
    marginTop: -40,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 6,
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  recipeTitle: {
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 28,
  },
  metaInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 14,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  verticalDivider: {
    height: 16,
    width: 1,
    backgroundColor: '#DDD',
  },
  section: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sectionSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  servingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  servingsSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    height: 32,
  },
  servingBtn: {
    width: 32,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  servingsText: {
    paddingHorizontal: 10,
    fontSize: 12,
    fontWeight: '700',
  },
  addAllShoppingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
    borderRadius: 10,
    marginBottom: 12,
  },
  addAllShoppingText: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  ingredientsList: {
    marginTop: 6,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  ingredientLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ingredientName: {
    fontSize: 13,
    fontWeight: '500',
  },
  ingredientRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingredientAmount: {
    fontSize: 12,
    fontWeight: '600',
  },
  addSingleIngBtn: {
    marginLeft: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  stepNumberCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  stepText: {
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
  reviewBox: {
    marginTop: 12,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  reviewBoxTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  starsInputRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  reviewInput: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    fontSize: 12,
    textAlignVertical: 'top',
  },
  submitReviewBtn: {
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  submitReviewText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
  reviewRow: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reviewAuthor: {
    fontSize: 12,
    fontWeight: '700',
  },
  reviewDate: {
    fontSize: 10,
    color: '#999',
  },
  ratingStars: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  reviewComment: {
    fontSize: 12,
    lineHeight: 16,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    zIndex: 99,
  },
  fab: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  fabText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 8,
  },
});
