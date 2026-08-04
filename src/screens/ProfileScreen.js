import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>👨‍🍳</Text>
        </View>
        <Text style={styles.name}>Head Chef</Text>
        <Text style={styles.level}>Level 5 • Master Roaster</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>12</Text>
          <Text style={styles.statLabel}>Recipes</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>3</Text>
          <Text style={styles.statLabel}>Badges</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Edit Profile</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', alignItems: 'center' },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 30 },
  avatarPlaceholder: { 
    width: 100, height: 100, borderRadius: 50, backgroundColor: '#EDF2F4', 
    justifyContent: 'center', alignItems: 'center', marginBottom: 15 
  },
  avatarText: { fontSize: 40 },
  name: { fontSize: 24, fontWeight: 'bold', color: '#2B2D42', marginBottom: 5 },
  level: { fontSize: 16, color: '#E63946', fontWeight: '600' },
  statsContainer: { 
    flexDirection: 'row', width: '80%', justifyContent: 'space-around', 
    backgroundColor: '#FFFFFF', padding: 20, borderRadius: 16, marginBottom: 30,
    borderWidth: 1, borderColor: '#EDF2F4'
  },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#2B2D42' },
  statLabel: { fontSize: 14, color: '#8D99AE', marginTop: 5 },
  button: { 
    backgroundColor: '#E63946', paddingVertical: 15, paddingHorizontal: 40, 
    borderRadius: 25 
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }
});