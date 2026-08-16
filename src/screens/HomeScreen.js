import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  FlatList,
  Pressable,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { getPopularRecipes, getCategories, getRecipesByCategory, searchRecipes, getAreas, getRecipesByArea } from '../utils/api';
import { getRecipeMetadata } from '../utils/helpers';
import RecipeCard from '../components/RecipeCard';
import FilterBadge from '../components/FilterBadge';
import VoiceSearchModal from '../components/VoiceSearchModal';
import { Ionicons, Feather } from '@expo/vector-icons';

const SUGGESTIONS = [
  'Chicken', 'Beef', 'Pork', 'Fish', 'Salad', 'Soup', 'Pasta', 'Rice',
  'Dessert', 'Cake', 'Chocolate', 'Pie', 'Apple', 'Banana', 'Carrots',
  'Potato', 'Tomato', 'Curry', 'Spicy', 'Vegan', 'Vegetarian', 'Gluten Free'
];

export default function HomeScreen({ navigation }) {
  const { theme, themeMode, toggleTheme } = useTheme();
  const { addRecentSearch } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  // Recipe listings
  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Voice Search Modal State
  const [voiceVisible, setVoiceVisible] = useState(false);

  // Filters State
  const [showFilters, setShowFilters] = useState(false);
  const [dietFilter, setDietFilter] = useState(null); // 'vegetarian', 'vegan', 'jain', 'glutenFree'
  const [timeFilter, setTimeFilter] = useState(null); // 15, 30, 45, 60 (under X minutes)
  const [spiceFilter, setSpiceFilter] = useState(null); // 0, 1, 2, 3 (spice level)

  const insets = useSafeAreaInsets();

  // Load Categories and initial Feed
  useEffect(() => {
    const initializeFeed = async () => {
      setLoading(true);
      try {
        const [cats, areasList, popular] = await Promise.all([
          getCategories(),
          getAreas(),
          getPopularRecipes()
        ]);
        const formattedCats = cats.map(c => ({ id: c.idCategory, name: c.strCategory, type: 'category' }));
        const formattedAreas = areasList.filter(a => a.strArea !== 'Indian').map(a => ({ id: a.strArea, name: a.strArea, type: 'area' }));
        
        // Inject Smart Interceptor categories for Indian Cuisines
        formattedAreas.unshift(
          { id: 'South Indian', name: 'South Indian', type: 'mock' },
          { id: 'North Indian', name: 'North Indian', type: 'mock' }
        );

        setCategories([...formattedCats, ...formattedAreas]);
        setRecipes(popular);
        setFilteredRecipes(popular);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initializeFeed();
  }, []);

  // Filter recipes client-side whenever filters or base recipe list changes
  useEffect(() => {
    let result = [...recipes];

    if (dietFilter) {
      result = result.filter((recipe) => {
        const meta = getRecipeMetadata(recipe);
        if (dietFilter === 'vegetarian') return meta.isVegetarian;
        if (dietFilter === 'vegan') return meta.isVegan;
        if (dietFilter === 'jain') return meta.isJain;
        if (dietFilter === 'glutenFree') return meta.isGlutenFree;
        return true;
      });
    }

    if (timeFilter) {
      result = result.filter((recipe) => {
        const meta = getRecipeMetadata(recipe);
        return meta.cookingTime <= timeFilter;
      });
    }

    if (spiceFilter !== null) {
      result = result.filter((recipe) => {
        const meta = getRecipeMetadata(recipe);
        return meta.spiceLevel === spiceFilter;
      });
    }

    setFilteredRecipes(result);
  }, [recipes, dietFilter, timeFilter, spiceFilter]);

  // Handle Search Input Change
  const handleQueryChange = (text) => {
    setSearchQuery(text);
    if (text.trim().length > 0) {
      // Filter list of offline suggestion chips
      const filtered = SUGGESTIONS.filter((item) =>
        item.toLowerCase().startsWith(text.toLowerCase()) && 
        item.toLowerCase() !== text.toLowerCase()
      ).slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  // Perform search (either through button, voice, or suggestion click)
  const performSearch = async (query) => {
    if (!query || !query.trim()) return;
    setLoading(true);
    setSearchQuery(query);
    setSuggestions([]);
    setSelectedCategory(null);
    addRecentSearch(query);
    
    try {
      const results = await searchRecipes(query);
      setRecipes(results);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Select Category
  const handleSelectCategory = async (item) => {
    if (selectedCategory === item.name) {
      // deselect
      handleClearSearch();
      return;
    }
    setSearchQuery('');
    setSuggestions([]);
    setLoading(true);
    if (!item.name) {
      setSelectedCategory(null);
      try {
        const popular = await getPopularRecipes();
        setRecipes(popular);
      } catch (e) { console.error(e); }
    } else {
      setSelectedCategory(item.name);
      try {
        let results = [];
        if (item.type === 'mock') {
          // Smart Interceptor for North / South Indian
          const searchTerms = item.name === 'South Indian' 
            ? ['Dosa', 'Idli', 'Sambar', 'Chettinad', 'Kerala', 'Rasam', 'Apam'] 
            : ['Paneer', 'Tandoori', 'Butter Chicken', 'Dal', 'Naan', 'Tikka', 'Gobi'];
          
          const searchPromises = searchTerms.map(term => searchRecipes(term));
          const allSearches = await Promise.all(searchPromises);
          
          const combined = allSearches.flat().filter(Boolean);
          // Deduplicate by idMeal
          const uniqueRecipes = Array.from(new Map(combined.map(r => [r.idMeal, r])).values());
          results = uniqueRecipes;
        } else {
          results = item.type === 'area' ? await getRecipesByArea(item.name) : await getRecipesByCategory(item.name);
        }
        
        // Detailed results are required for dietary filters, but filter.php only returns small meals info.
        // Therefore, we can still load them. The getRecipeMetadata helper handles items with missing detail properties
        // gracefully using stable hashing of meal ID.
        setRecipes(results);
      } catch (e) { console.error(e); }
    }
    setLoading(false);
  };

  const handleClearSearch = async () => {
    setSearchQuery('');
    setSuggestions([]);
    setSelectedCategory(null);
    setLoading(true);
    try {
      const popular = await getPopularRecipes();
      setRecipes(popular);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const resetAllFilters = () => {
    setDietFilter(null);
    setTimeFilter(null);
    setSpiceFilter(null);
  };

  const activeFilterCount = 
    (dietFilter ? 1 : 0) + 
    (timeFilter ? 1 : 0) + 
    (spiceFilter !== null ? 1 : 0);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: Math.max(insets.top, 20) }]}>
      <StatusBar barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'} />
      
      {/* Header Bar */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerSubtitle, { color: theme.colors.primary }]}>Welcome to</Text>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Spoonful</Text>
        </View>
        <Pressable
          onPress={toggleTheme}
          style={[styles.themeBtn, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
        >
          <Ionicons
            name={themeMode === 'dark' ? 'sunny-sharp' : 'moon-sharp'}
            size={22}
            color={themeMode === 'dark' ? theme.colors.accent : theme.colors.primary}
          />
        </Pressable>
      </View>

      {/* Smart Search Bar */}
      <View style={styles.searchSection}>
        <View style={[styles.searchBar, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Feather name="search" size={18} color={theme.colors.textSecondary} style={styles.searchIcon} />
          
          <TextInput
            style={[styles.input, { color: theme.colors.text }]}
            placeholder="Search recipes, ingredients..."
            placeholderTextColor={theme.colors.textSecondary}
            value={searchQuery}
            onChangeText={handleQueryChange}
            onSubmitEditing={() => performSearch(searchQuery)}
            returnKeyType="search"
          />

          {searchQuery ? (
            <Pressable onPress={handleClearSearch} style={styles.clearIcon}>
              <Ionicons name="close-circle" size={18} color={theme.colors.textSecondary} />
            </Pressable>
          ) : null}

          {/* Voice Search Button */}
          <Pressable onPress={() => setVoiceVisible(true)} style={styles.micBtn}>
            <Ionicons name="mic" size={20} color={theme.colors.primary} />
          </Pressable>
        </View>

        {/* Suggestion Dropdown */}
        {suggestions.length > 0 && (
          <View style={[styles.suggestionsDropdown, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            {suggestions.map((item, idx) => (
              <Pressable
                key={idx}
                onPress={() => performSearch(item)}
                style={[styles.suggestionItem, { borderBottomColor: theme.colors.border }]}
              >
                <Feather name="trending-up" size={14} color={theme.colors.textSecondary} style={{ marginRight: 10 }} />
                <Text style={{ color: theme.colors.text, fontSize: 14 }}>{item}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Filter Row Button & Categories Header */}
      <View style={styles.filterButtonRow}>
        <Pressable
          onPress={() => setShowFilters(!showFilters)}
          style={[
            styles.filterToggle,
            {
              backgroundColor: showFilters || activeFilterCount > 0 ? theme.colors.accentLight : theme.colors.card,
              borderColor: activeFilterCount > 0 ? theme.colors.primary : theme.colors.border
            }
          ]}
        >
          <Feather name="sliders" size={16} color={activeFilterCount > 0 ? theme.colors.primary : theme.colors.text} />
          <Text style={[styles.filterToggleText, { color: activeFilterCount > 0 ? theme.colors.primary : theme.colors.text }]}>
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </Text>
          <Ionicons
            name={showFilters ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={activeFilterCount > 0 ? theme.colors.primary : theme.colors.textSecondary}
          />
        </Pressable>

        {/* Selected Quick Badges */}
        {activeFilterCount > 0 && (
          <Pressable onPress={resetAllFilters} style={styles.clearFiltersBadge}>
            <Text style={{ color: theme.colors.danger, fontSize: 11, fontWeight: '700' }}>Reset Filters</Text>
          </Pressable>
        )}
      </View>

      {/* Expandable Filter Drawer Panel */}
      {showFilters && (
        <View style={[styles.filterPanel, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          {/* Dietary filters */}
          <Text style={[styles.filterTitle, { color: theme.colors.text }]}>Dietary Preference</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterGroup}>
            <FilterBadge
              label="Vegetarian 🥗"
              selected={dietFilter === 'vegetarian'}
              onPress={() => setDietFilter(dietFilter === 'vegetarian' ? null : 'vegetarian')}
            />
            <FilterBadge
              label="Vegan 🌱"
              selected={dietFilter === 'vegan'}
              onPress={() => setDietFilter(dietFilter === 'vegan' ? null : 'vegan')}
            />
            <FilterBadge
              label="Jain 🕉️"
              selected={dietFilter === 'jain'}
              onPress={() => setDietFilter(dietFilter === 'jain' ? null : 'jain')}
            />
            <FilterBadge
              label="Gluten-Free 🌾"
              selected={dietFilter === 'glutenFree'}
              onPress={() => setDietFilter(dietFilter === 'glutenFree' ? null : 'glutenFree')}
            />
          </ScrollView>

          {/* Time filters */}
          <Text style={[styles.filterTitle, { color: theme.colors.text, marginTop: 12 }]}>Cooking Time</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterGroup}>
            <FilterBadge
              label="Under 15 mins"
              selected={timeFilter === 15}
              onPress={() => setTimeFilter(timeFilter === 15 ? null : 15)}
            />
            <FilterBadge
              label="Under 30 mins"
              selected={timeFilter === 30}
              onPress={() => setTimeFilter(timeFilter === 30 ? null : 30)}
            />
            <FilterBadge
              label="Under 45 mins"
              selected={timeFilter === 45}
              onPress={() => setTimeFilter(timeFilter === 45 ? null : 45)}
            />
            <FilterBadge
              label="Under 60 mins"
              selected={timeFilter === 60}
              onPress={() => setTimeFilter(timeFilter === 60 ? null : 60)}
            />
          </ScrollView>

          {/* Spice Level filters */}
          <Text style={[styles.filterTitle, { color: theme.colors.text, marginTop: 12 }]}>Spice Level</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterGroup}>
            <FilterBadge
              label="Mild 🍃"
              selected={spiceFilter === 0}
              onPress={() => setSpiceFilter(spiceFilter === 0 ? null : 0)}
            />
            <FilterBadge
              label="Medium 🌶️"
              selected={spiceFilter === 1}
              onPress={() => setSpiceFilter(spiceFilter === 1 ? null : 1)}
            />
            <FilterBadge
              label="Hot 🌶️🌶️"
              selected={spiceFilter === 2}
              onPress={() => setSpiceFilter(spiceFilter === 2 ? null : 2)}
            />
            <FilterBadge
              label="Extra Hot 🌶️🌶️🌶️"
              selected={spiceFilter === 3}
              onPress={() => setSpiceFilter(spiceFilter === 3 ? null : 3)}
            />
          </ScrollView>
        </View>
      )}

      {/* Main Categories Row */}
      {!searchQuery && (
        <View style={styles.categoriesSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Categories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScroll}
          >
            {categories.map((item) => {
              const isSelected = selectedCategory === item.name;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleSelectCategory(item)}
                  style={[
                    styles.categoryItem,
                    {
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.card,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border
                    }
                  ]}
                >
                  <Text style={[styles.categoryText, { color: isSelected ? theme.colors.background : theme.colors.textSecondary }]}>
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Recipes Feed List */}
      <View style={styles.feedSection}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {searchQuery
            ? `Search Results for "${searchQuery}"`
            : selectedCategory
            ? `${selectedCategory} Recipes`
            : 'Popular Recipes'}
          {` (${filteredRecipes.length})`}
        </Text>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ marginTop: 12, color: theme.colors.textSecondary }}>Whisking up recipes...</Text>
          </View>
        ) : filteredRecipes.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="restaurant-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.text }]}>No recipes found</Text>
            <Text style={{ color: theme.colors.textSecondary, textAlign: 'center', marginHorizontal: 30, marginTop: 4 }}>
              Try adjusting your query or filters (e.g. searching for another ingredient or lowering restrictions).
            </Text>
            {activeFilterCount > 0 && (
              <Pressable
                onPress={resetAllFilters}
                style={[styles.resetBtn, { backgroundColor: theme.colors.primary }]}
              >
                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Reset All Filters</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <FlatList
            data={filteredRecipes}
            keyExtractor={(item) => item.idMeal}
            numColumns={2}
            renderItem={({ item }) => (
              <RecipeCard
                recipe={item}
                onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.idMeal, mealName: item.strMeal })}
              />
            )}
            contentContainerStyle={styles.feedList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Voice Search Modal */}
      <VoiceSearchModal
        visible={voiceVisible}
        onClose={() => setVoiceVisible(false)}
        onSearch={performSearch}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    marginTop: -2,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  searchSection: {
    paddingHorizontal: 16,
    marginVertical: 10,
    zIndex: 99,
  },
  searchBar: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    height: '100%',
  },
  clearIcon: {
    padding: 6,
  },
  micBtn: {
    padding: 6,
    marginLeft: 4,
  },
  suggestionsDropdown: {
    position: 'absolute',
    top: 52,
    left: 16,
    right: 16,
    borderRadius: 16,
    borderWidth: 1,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filterButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginVertical: 4,
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterToggleText: {
    fontSize: 12,
    fontWeight: '600',
    marginHorizontal: 6,
  },
  clearFiltersBadge: {
    marginLeft: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  filterPanel: {
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 4,
    marginBottom: 8,
  },
  filterTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  filterGroup: {
    flexDirection: 'row',
  },
  categoriesSection: {
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  categoriesScroll: {
    paddingHorizontal: 12,
  },
  categoryItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  feedSection: {
    flex: 1,
    marginTop: 8,
  },
  feedList: {
    paddingHorizontal: 8,
    paddingBottom: 90,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  resetBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
});
