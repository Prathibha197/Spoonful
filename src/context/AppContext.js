import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

const STORAGE_KEYS = {
  FAVORITES: '@spoonful_favorites',
  SHOPPING_LIST: '@spoonful_shopping_list',
  RECENT_SEARCHES: '@spoonful_recent_searches',
  COOKED_DISHES: '@spoonful_cooked_dishes',
  REVIEWS: '@spoonful_reviews',
};

// Available badges with descriptions and icons
export const AVAILABLE_BADGES = [
  { id: 'novice', name: 'Noodle Novice', desc: 'Cooked your first recipe!', icon: '🍳', criteria: '1 dish cooked' },
  { id: 'apprentice', name: 'Sizzle Apprentice', desc: 'Cooked 3 delicious recipes!', icon: '🔥', criteria: '3 dishes cooked' },
  { id: 'connoisseur', name: 'Flavor Connoisseur', desc: 'Cooked 5+ recipes!', icon: '👑', criteria: '5 dishes cooked' },
  { id: 'spice_lord', name: 'Spice Lord', desc: 'Cooked a highly spicy dish!', icon: '🌶️', criteria: '1 spicy dish cooked' },
  { id: 'master_chef', name: 'Spoonful Master Chef', desc: 'Cooked a highly complex recipe!', icon: '👨‍🍳', criteria: '1 hard/complex dish cooked' },
  { id: 'grand_emperor', name: 'Grand Culinary Emperor', desc: 'Cooked 10+ recipes and mastered the kitchen!', icon: '🏆', criteria: '10 dishes cooked' },
];

export const AppProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [cookedDishes, setCookedDishes] = useState([]);
  const [reviews, setReviews] = useState({}); // { [recipeId]: [{ rating, comment, date, author }] }
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load all persistent data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [favs, shop, recents, cooked, rvs] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
          AsyncStorage.getItem(STORAGE_KEYS.SHOPPING_LIST),
          AsyncStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES),
          AsyncStorage.getItem(STORAGE_KEYS.COOKED_DISHES),
          AsyncStorage.getItem(STORAGE_KEYS.REVIEWS),
        ]);

        if (favs) {
          setFavorites(JSON.parse(favs));
        } else {
          // Pre-populate with default favorites for visual showcase
          const defaultFavs = [
            {
              idMeal: "52772",
              strMeal: "Teriyaki Chicken Casserole",
              strCategory: "Chicken",
              strArea: "Japanese",
              strMealThumb: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg"
            },
            {
              idMeal: "52855",
              strMeal: "Banana Pancakes",
              strCategory: "Dessert",
              strArea: "American",
              strMealThumb: "https://www.themealdb.com/images/media/meals/sywspf1511383849.jpg"
            }
          ];
          setFavorites(defaultFavs);
          saveFavorites(defaultFavs);
        }

        if (shop) setShoppingList(JSON.parse(shop));
        if (recents) setRecentSearches(JSON.parse(recents));

        if (cooked) {
          const parsedCooked = JSON.parse(cooked);
          setCookedDishes(parsedCooked);
          recalculateBadges(parsedCooked);
        } else {
          // Pre-populate with default cooked history
          const defaultCooked = [
            {
              id: "1",
              recipeId: "52772",
              recipeName: "Teriyaki Chicken Casserole",
              complexity: 2,
              spiceLevel: 1,
              date: "Aug 8, 2026",
              imageUri: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg"
            },
            {
              id: "2",
              recipeId: "52855",
              recipeName: "Banana Pancakes",
              complexity: 1,
              spiceLevel: 0,
              date: "Aug 5, 2026",
              imageUri: "https://www.themealdb.com/images/media/meals/sywspf1511383849.jpg"
            }
          ];
          setCookedDishes(defaultCooked);
          recalculateBadges(defaultCooked);
          saveCookedDishes(defaultCooked);
        }

        if (rvs) setReviews(JSON.parse(rvs));
      } catch (e) {
        console.error('Failed to load local storage data', e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Save actions
  const saveFavorites = async (data) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(data));
    } catch (e) { console.error(e); }
  };

  const saveShoppingList = async (data) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SHOPPING_LIST, JSON.stringify(data));
    } catch (e) { console.error(e); }
  };

  const saveRecentSearches = async (data) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(data));
    } catch (e) { console.error(e); }
  };

  const saveCookedDishes = async (data) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.COOKED_DISHES, JSON.stringify(data));
    } catch (e) { console.error(e); }
  };

  const saveReviews = async (data) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(data));
    } catch (e) { console.error(e); }
  };

  // Toggle Favorite
  const toggleFavorite = (recipe) => {
    setFavorites((prev) => {
      const isFav = prev.some((item) => item.idMeal === recipe.idMeal);
      let updated;
      if (isFav) {
        updated = prev.filter((item) => item.idMeal !== recipe.idMeal);
      } else {
        updated = [recipe, ...prev];
      }
      saveFavorites(updated);
      return updated;
    });
  };

  const isFavorite = (recipeId) => {
    return favorites.some((item) => item.idMeal === recipeId);
  };

  // Add to Shopping List
  const addToShoppingList = (ingredients) => {
    setShoppingList((prev) => {
      let updated = [...prev];
      ingredients.forEach((newIng) => {
        // Avoid exact duplicates (name + measure unit)
        const matchIdx = updated.findIndex(
          (item) => item.name.toLowerCase() === newIng.name.toLowerCase()
        );
        if (matchIdx > -1) {
          // If ingredient exists, append / merge quantities or keep both if units differ.
          // For simplicity, update quantity representation or leave it.
          updated[matchIdx].amount = `${updated[matchIdx].amount}, ${newIng.amount}`;
        } else {
          updated.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            name: newIng.name,
            amount: newIng.amount,
            checked: false,
            recipeName: newIng.recipeName,
          });
        }
      });
      saveShoppingList(updated);
      return updated;
    });
  };

  // Toggle shopping list item checked state
  const toggleShoppingItem = (itemId) => {
    setShoppingList((prev) => {
      const updated = prev.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      );
      saveShoppingList(updated);
      return updated;
    });
  };

  // Remove from Shopping List
  const removeFromShoppingList = (itemId) => {
    setShoppingList((prev) => {
      const updated = prev.filter((item) => item.id !== itemId);
      saveShoppingList(updated);
      return updated;
    });
  };

  const clearCheckedShoppingItems = () => {
    setShoppingList((prev) => {
      const updated = prev.filter((item) => !item.checked);
      saveShoppingList(updated);
      return updated;
    });
  };

  // Recent Searches
  const addRecentSearch = (query) => {
    if (!query || !query.trim()) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter((q) => q.toLowerCase() !== query.toLowerCase());
      const updated = [query, ...filtered].slice(0, 10);
      saveRecentSearches(updated);
      return updated;
    });
  };

  const removeRecentSearch = (query) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((q) => q !== query);
      saveRecentSearches(updated);
      return updated;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    saveRecentSearches([]);
  };

  // Cooked Dish Journal & Gamification
  const addCookedDish = (dish) => {
    // dish: { recipeId, recipeName, imageUri, complexity (1-3), spiceLevel (0-3) }
    const newEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      ...dish,
    };
    setCookedDishes((prev) => {
      const updated = [newEntry, ...prev];
      saveCookedDishes(updated);
      recalculateBadges(updated);
      return updated;
    });
  };

  const updateCookedDishImage = (dishId, imageUri) => {
    setCookedDishes((prev) => {
      const updated = prev.map((dish) =>
        dish.id === dishId ? { ...dish, imageUri } : dish
      );
      saveCookedDishes(updated);
      return updated;
    });
  };

  // Recalculate achievement badges
  const recalculateBadges = (cookedList) => {
    const unlocked = [];
    const count = cookedList.length;

    if (count >= 1) unlocked.push('novice');
    if (count >= 3) unlocked.push('apprentice');
    if (count >= 5) unlocked.push('connoisseur');
    if (count >= 10) unlocked.push('grand_emperor');

    // Spice Lord badge: check if any cooked dish had spiceLevel >= 2 (Hot)
    const cookedSpicy = cookedList.some((d) => d.spiceLevel >= 2);
    if (cookedSpicy) unlocked.push('spice_lord');

    // Master Chef badge: check if any cooked dish had complexity >= 3 (Hard)
    const cookedHard = cookedList.some((d) => d.complexity >= 3);
    if (cookedHard) unlocked.push('master_chef');

    setBadges(unlocked);
  };

  // Add Rating & Review
  const addReview = (recipeId, rating, comment) => {
    const newReview = {
      rating,
      comment,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      author: 'You',
    };

    setReviews((prev) => {
      const recipeReviews = prev[recipeId] || [];
      const updated = {
        ...prev,
        [recipeId]: [newReview, ...recipeReviews],
      };
      saveReviews(updated);
      return updated;
    });
  };

  return (
    <AppContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        shoppingList,
        addToShoppingList,
        toggleShoppingItem,
        removeFromShoppingList,
        clearCheckedShoppingItems,
        recentSearches,
        addRecentSearch,
        removeRecentSearch,
        clearRecentSearches,
        cookedDishes,
        addCookedDish,
        updateCookedDishImage,
        badges,
        reviews,
        addReview,
        loading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
