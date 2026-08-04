import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SAVED_RECIPES = [
  { id: '1', title: 'Spicy Garlic Pasta', time: '15 Min', image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&q=80&w=400' },
  { id: '2', title: 'Grilled Lemon Chicken', time: '30 Min', image: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&q=80&w=400' },
];

export default function FavoritesScreen() {
  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardTime}>⏱️ {item.time}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Recipes</Text>
      </View>
      <FlatList
        data={SAVED_RECIPES}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20, paddingBottom: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2B2D42' },
  list: { paddingHorizontal: 20 },
  card: { 
    flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 12, 
    marginBottom: 15, overflow: 'hidden', borderWidth: 1, borderColor: '#EDF2F4'
  },
  image: { width: 100, height: 100, backgroundColor: '#EDF2F4' },
  cardInfo: { flex: 1, padding: 15, justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#2B2D42', marginBottom: 5 },
  cardTime: { fontSize: 14, color: '#8D99AE' }
});