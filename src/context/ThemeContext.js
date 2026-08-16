import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const lightTheme = {
  dark: false,
  colors: {
    primary: '#FF6B35', // Orange Spoonful
    secondary: '#00A896', // Warm Teal
    background: '#FFFDF9', // Creamy White
    surface: '#FFFFFF', // Clean White
    card: '#F8F6F0', // Soft Grey Cream
    text: '#1A1D20', // Dark Charcoal
    textSecondary: '#626D77', // Soft Grey
    border: '#E8E6E0', // Warm Border
    notification: '#FF6B35',
    accent: '#FFB800', // Gold/Star
    shadow: '#000000',
    white: '#FFFFFF',
    darkOnly: '#121212',
    accentLight: '#FFEFEB',
    success: '#2EC4B6',
    danger: '#E71D36',
    jainGreen: '#4CAF50',
    veganLeaf: '#81C784',
  },
  typography: {
    fontFamily: 'System',
  }
};

export const darkTheme = {
  dark: true,
  colors: {
    primary: '#FF7A45', // Lighter Orange
    secondary: '#05C7B4', // Bright Teal
    background: '#121212', // Deep Charcoal
    surface: '#1E1E1E', // Dark Surface
    card: '#282828', // Medium Dark Card
    text: '#F4F4F9', // Light Grey/White
    textSecondary: '#A0AAB2', // Light Grey Text
    border: '#2C2C2C', // Dark Border
    notification: '#FF7A45',
    accent: '#FFC72C', // Gold/Star
    shadow: '#000000',
    white: '#FFFFFF',
    darkOnly: '#121212',
    accentLight: '#2C1D18',
    success: '#2EC4B6',
    danger: '#FF5C5C',
    jainGreen: '#81C784',
    veganLeaf: '#A5D6A7',
  },
  typography: {
    fontFamily: 'System',
  }
};

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState(systemScheme || 'light');

  useEffect(() => {
    if (systemScheme) {
      setThemeMode(systemScheme);
    }
  }, [systemScheme]);

  const toggleTheme = () => {
    setThemeMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const theme = themeMode === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, themeMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
