import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import all your modular screens
import FavoritesScreen from './src/screens/FavoritesScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SearchScreen from './src/screens/SearchScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: '#E63946', 
            tabBarInactiveTintColor: '#8D99AE',
            headerStyle: { backgroundColor: '#FFFFFF' },
            headerTitleStyle: { fontWeight: 'bold' },
            headerShown: false, // Hides the default top header so our custom ones show nicely
          }}
        >
          <Tab.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ tabBarIcon: () => <Text>🏠</Text> }}
          />
          <Tab.Screen 
            name="Search" 
            component={SearchScreen} 
            options={{ tabBarIcon: () => <Text>🔍</Text> }}
          />
          <Tab.Screen 
            name="Favorites" 
            component={FavoritesScreen} 
            options={{ tabBarIcon: () => <Text>❤️</Text> }}
          />
          <Tab.Screen 
            name="Profile" 
            component={ProfileScreen} 
            options={{ tabBarIcon: () => <Text>👤</Text> }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}