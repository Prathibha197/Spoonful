const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

export const searchRecipes = async (query) => {
  try {
    const response = await fetch(`${BASE_URL}/search.php?s=${encodeURIComponent(query)}`);
    const data = await response.json();
    return data.meals || [];
  } catch (error) {
    console.error('API Error searching recipes:', error);
    return [];
  }
};

export const getCategories = async () => {
  try {
    const response = await fetch(`${BASE_URL}/categories.php`);
    const data = await response.json();
    return data.categories || [];
  } catch (error) {
    console.error('API Error getting categories:', error);
    return [];
  }
};

export const getRecipesByCategory = async (category) => {
  try {
    const response = await fetch(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
    const data = await response.json();
    return data.meals || [];
  } catch (error) {
    console.error('API Error getting recipes by category:', error);
    return [];
  }
};

export const getAreas = async () => {
  try {
    const response = await fetch(`${BASE_URL}/list.php?a=list`);
    const data = await response.json();
    return data.meals || [];
  } catch (error) {
    console.error('API Error getting areas:', error);
    return [];
  }
};

export const getRecipesByArea = async (area) => {
  try {
    const response = await fetch(`${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`);
    const data = await response.json();
    return data.meals || [];
  } catch (error) {
    console.error('API Error getting recipes by area:', error);
    return [];
  }
};

export const getRecipeDetails = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
    const data = await response.json();
    return data.meals ? data.meals[0] : null;
  } catch (error) {
    console.error('API Error getting recipe details:', error);
    return null;
  }
};

export const getRandomRecipe = async () => {
  try {
    const response = await fetch(`${BASE_URL}/random.php`);
    const data = await response.json();
    return data.meals ? data.meals[0] : null;
  } catch (error) {
    console.error('API Error getting random recipe:', error);
    return null;
  }
};

// Fetch initial feed recipes
export const getPopularRecipes = async () => {
  // Let's query by searching with an empty string or a default letter like 'b' to get a rich list.
  try {
    const response = await fetch(`${BASE_URL}/search.php?s=`);
    const data = await response.json();
    return data.meals || [];
  } catch (error) {
    console.error('API Error getting popular recipes:', error);
    return [];
  }
};
