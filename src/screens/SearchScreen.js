import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snacks', 'Drinks'];

export default function SearchScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput 
            style={styles.searchInput}
            placeholder="Search recipes, ingredients..."
            placeholderTextColor="#8D99AE"
          />
        </View>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Browse Categories</Text>
        <View style={styles.grid}>
          {CATEGORIES.map((cat, index) => (
            <TouchableOpacity key={index} style={styles.gridItem}>
              <Text style={styles.gridItemText}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2B2D42', marginBottom: 15 },
  searchBar: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', 
    borderRadius: 12, paddingHorizontal: 15, height: 50,
    borderWidth: 1, borderColor: '#EDF2F4'
  },
  searchIcon: { marginRight: 10, fontSize: 18 },
  searchInput: { flex: 1, fontSize: 16, color: '#2B2D42' },
  content: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#2B2D42', marginBottom: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridItem: { 
    width: '48%', backgroundColor: '#FFFFFF', paddingVertical: 20, 
    borderRadius: 12, alignItems: 'center', marginBottom: 15,
    borderWidth: 1, borderColor: '#EDF2F4'
  },
  gridItemText: { fontWeight: '600', color: '#8D99AE' }
});