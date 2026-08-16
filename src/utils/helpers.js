// Helper utilities for parsing ingredients, scaling, and filters

// 1. Parse API ingredient/measure pairs into a clean array
export const parseIngredients = (meal) => {
  if (!meal) return [];
  const ingredients = [];
  
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    
    if (ingredient && ingredient.trim() !== '') {
      ingredients.push({
        name: ingredient.trim(),
        amount: measure ? measure.trim() : '',
      });
    }
  }
  return ingredients;
};

// 2. Parse and scale measurement quantities based on servings ratio
// Example: "1/2 cup" -> servingsRatio = 2 -> "1 cup"
export const scaleQuantity = (amountStr, ratio) => {
  if (!amountStr || ratio === 1) return amountStr;

  // Pattern matches numbers, fractions, decimals
  // Matches: "1 1/2", "1/2", "0.5", "2", "2.5"
  const fractionRegex = /(\d+)\s+(\d+)\/(\d+)/; // matches "1 1/2"
  const simpleFractionRegex = /(\d+)\/(\d+)/;    // matches "1/2"
  const decimalRegex = /(\d+\.\d+|\d+)/;         // matches "1.5" or "2"

  let value = 0;
  let remainingText = amountStr;

  try {
    if (fractionRegex.test(amountStr)) {
      const match = amountStr.match(fractionRegex);
      const whole = parseInt(match[1], 10);
      const num = parseInt(match[2], 10);
      const den = parseInt(match[3], 10);
      value = whole + num / den;
      remainingText = amountStr.replace(match[0], '').trim();
    } else if (simpleFractionRegex.test(amountStr)) {
      const match = amountStr.match(simpleFractionRegex);
      const num = parseInt(match[1], 10);
      const den = parseInt(match[2], 10);
      value = num / den;
      remainingText = amountStr.replace(match[0], '').trim();
    } else if (decimalRegex.test(amountStr)) {
      const match = amountStr.match(decimalRegex);
      value = parseFloat(match[1]);
      remainingText = amountStr.replace(match[1], '').trim();
    } else {
      return amountStr; // Return as-is if no number is found
    }

    const scaledValue = value * ratio;
    
    // Format scaled value nicely
    let formattedValue;
    if (scaledValue % 1 === 0) {
      formattedValue = scaledValue.toString();
    } else {
      // Check if it matches a standard fraction closely
      const fractionalPart = scaledValue % 1;
      const wholePart = Math.floor(scaledValue);
      
      if (Math.abs(fractionalPart - 0.5) < 0.05) {
        formattedValue = wholePart > 0 ? `${wholePart} 1/2` : '1/2';
      } else if (Math.abs(fractionalPart - 0.25) < 0.05) {
        formattedValue = wholePart > 0 ? `${wholePart} 1/4` : '1/4';
      } else if (Math.abs(fractionalPart - 0.75) < 0.05) {
        formattedValue = wholePart > 0 ? `${wholePart} 3/4` : '3/4';
      } else if (Math.abs(fractionalPart - 0.33) < 0.05) {
        formattedValue = wholePart > 0 ? `${wholePart} 1/3` : '1/3';
      } else if (Math.abs(fractionalPart - 0.66) < 0.05) {
        formattedValue = wholePart > 0 ? `${wholePart} 2/3` : '2/3';
      } else {
        formattedValue = scaledValue.toFixed(2).replace(/\.?0+$/, ''); // clean trailing zeroes
      }
    }

    return `${formattedValue} ${remainingText}`.trim();
  } catch (e) {
    return amountStr; // Fallback to original in case of parsing errors
  }
};

// 3. Dynamic Dietary Tags, Spice Level, Cooking Time & Difficulty
export const getRecipeMetadata = (meal) => {
  if (!meal) return {
    isVegetarian: false,
    isVegan: false,
    isJain: false,
    isGlutenFree: false,
    spiceLevel: 0, // 0: Mild, 1: Medium, 2: Hot, 3: Extra Hot
    cookingTime: 30,
    difficulty: 'Medium',
    complexity: 2,
    parsedInstructions: []
  };

  const id = meal.idMeal || '0';
  const name = (meal.strMeal || '').toLowerCase();
  const category = (meal.strCategory || '').toLowerCase();
  const ingredients = parseIngredients(meal).map(i => i.name.toLowerCase());

  // Hashing helper for stable assignments based on ID
  const hashId = (str, mod) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % mod;
  };

  // Dietary logic
  const nonVegKeywords = ['chicken', 'beef', 'pork', 'mutton', 'fish', 'lamb', 'duck', 'meat', 'shrimp', 'prawn', 'crab', 'bacon', 'ham', 'turkey', 'seafood', 'salmon', 'tuna', 'cod'];
  const animalProducts = [...nonVegKeywords, 'milk', 'cheese', 'butter', 'egg', 'cream', 'yogurt', 'ghee', 'honey', 'mayo', 'lard'];
  const glutenKeywords = ['flour', 'wheat', 'bread', 'pasta', 'semolina', 'barley', 'rye'];
  const rootVegKeywords = ['onion', 'garlic', 'potato', 'carrot', 'beetroot', 'radish', 'ginger', 'turnip', 'sweet potato'];

  const hasNonVeg = ingredients.some(ing => nonVegKeywords.some(kw => ing.includes(kw)));
  const hasAnimalProd = ingredients.some(ing => animalProducts.some(kw => ing.includes(kw)));
  const hasGluten = ingredients.some(ing => glutenKeywords.some(kw => ing.includes(kw)));
  const hasRootVeg = ingredients.some(ing => rootVegKeywords.some(kw => ing.includes(kw)));

  const isVegetarian = category.includes('vegetarian') || category.includes('vegan') || category.includes('dessert') || !hasNonVeg;
  const isVegan = category.includes('vegan') || (!hasNonVeg && !hasAnimalProd);
  const isJain = isVegetarian && !hasRootVeg; // Vegetarian and no root vegetables
  const isGlutenFree = !hasGluten;

  // Spice levels based on keywords + hash fallback
  let spiceLevel = 0;
  const hotKeywords = ['chili', 'pepper', 'jalapeno', 'cayenne', 'spicy', 'hot', 'sriracha', 'habanero', 'tabasco'];
  const sweetKeywords = ['cake', 'pie', 'tart', 'pudding', 'chocolate', 'sweet', 'dessert', 'biscuit', 'cookie', 'fruit', 'jam'];
  const spicyCount = ingredients.filter(ing => hotKeywords.some(kw => ing.includes(kw))).length;

  const isSweetDish = category.toLowerCase().includes('dessert') || 
                      category.toLowerCase().includes('sweet') || 
                      category.toLowerCase().includes('miscellaneous') ||
                      sweetKeywords.some(kw => name.includes(kw));

  if (isSweetDish) {
    spiceLevel = 0;
  } else if (spicyCount > 2 || name.includes('spicy') || name.includes('chilli') || name.includes('curry')) {
    spiceLevel = 2; // Hot
  } else if (spicyCount > 0 || name.includes('pepper') || name.includes('masala')) {
    spiceLevel = 1; // Medium
  } else {
    // Check if category is curry, then Medium at least
    if (category.includes('curry')) {
      spiceLevel = 1;
    } else {
      // 10% chance of being spicy based on ID hash for variation
      spiceLevel = hashId(id, 10) === 7 ? 1 : 0;
    }
  }

  // Cooking Time: map to 15, 30, 45, 60 based on ID
  const times = [15, 20, 25, 30, 40, 45, 50, 60];
  const timeIndex = hashId(id, times.length);
  const cookingTime = times[timeIndex];

  // Difficulty / Complexity: based on number of ingredients and steps
  const parsedInstructions = meal.strInstructions
    ? meal.strInstructions
        .split('\r\n')
        .map(step => step.trim())
        .filter(step => step.length > 5 && !step.startsWith('STEP'))
    : [];

  const ingCount = ingredients.length;
  const stepCount = parsedInstructions.length;
  let difficulty = 'Medium';
  let complexity = 2;

  if (ingCount < 6 && stepCount < 5) {
    difficulty = 'Easy';
    complexity = 1;
  } else if (ingCount > 12 || stepCount > 10) {
    difficulty = 'Hard';
    complexity = 3;
  }

  return {
    isVegetarian,
    isVegan,
    isJain,
    isGlutenFree,
    spiceLevel,
    cookingTime,
    difficulty,
    complexity,
    parsedInstructions: parsedInstructions.length > 0 ? parsedInstructions : (meal.strInstructions ? [meal.strInstructions] : ['No instructions available.']),
  };
};
