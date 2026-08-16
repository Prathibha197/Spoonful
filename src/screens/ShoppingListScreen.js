import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, SafeAreaView, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ShoppingListScreen() {
  const { theme } = useTheme();
  const {
    shoppingList,
    toggleShoppingItem,
    removeFromShoppingList,
    clearCheckedShoppingItems
  } = useApp();
  const insets = useSafeAreaInsets();

  const handleClearChecked = () => {
    const checkedCount = shoppingList.filter(item => item.checked).length;
    if (checkedCount === 0) {
      Alert.alert('No Checked Items', 'Select ingredients by tapping them before clearing!');
      return;
    }

    Alert.confirm = Alert.alert(
      'Clear Grocery List',
      `Are you sure you want to remove the ${checkedCount} checked ingredient(s) from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearCheckedShoppingItems }
      ]
    );
  };

  const renderShoppingItem = ({ item }) => {
    return (
      <View
        style={[
          styles.itemRow,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            opacity: item.checked ? 0.6 : 1,
          }
        ]}
      >
        <Pressable onPress={() => toggleShoppingItem(item.id)} style={styles.checkWrapper}>
          <Ionicons
            name={item.checked ? 'checkbox' : 'square-outline'}
            size={22}
            color={item.checked ? theme.colors.secondary : theme.colors.textSecondary}
          />
          <View style={styles.textContainer}>
            <Text
              style={[
                styles.itemName,
                {
                  color: theme.colors.text,
                  textDecorationLine: item.checked ? 'line-through' : 'none',
                }
              ]}
            >
              {item.name}
            </Text>
            <Text style={[styles.itemRecipe, { color: theme.colors.textSecondary }]}>
              For: {item.recipeName}
            </Text>
          </View>
        </Pressable>

        <View style={styles.itemRight}>
          <Text style={[styles.itemAmount, { color: theme.colors.primary }]}>{item.amount}</Text>
          <Pressable onPress={() => removeFromShoppingList(item.id)} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top + 15, paddingBottom: insets.bottom + 80 }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View>
            <Text style={[styles.title, { color: theme.colors.text }]}>Shopping List</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Check off ingredients as you shop 🛒
            </Text>
          </View>
          
          {shoppingList.length > 0 && (
            <Pressable
              onPress={handleClearChecked}
              style={[styles.clearBtn, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
            >
              <Text style={[styles.clearBtnText, { color: theme.colors.danger }]}>Clear Bought</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Shopping List */}
      {shoppingList.length === 0 ? (
        <View style={styles.centered}>
          <View style={[styles.cartBg, { backgroundColor: theme.colors.accentLight }]}>
            <Ionicons name="cart-outline" size={48} color={theme.colors.primary} />
          </View>
          <Text style={[styles.emptyText, { color: theme.colors.text }]}>Your cart is empty</Text>
          <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
            Browse recipes and tap "+ Add to Shopping List" or checklist icons to automatically add ingredients here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={shoppingList}
          keyExtractor={(item) => item.id}
          renderItem={renderShoppingItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  clearBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginVertical: 6,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  checkWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textContainer: {
    marginLeft: 10,
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemRecipe: {
    fontSize: 10,
    marginTop: 2,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemAmount: {
    fontSize: 12,
    fontWeight: '700',
    marginRight: 12,
  },
  deleteBtn: {
    padding: 6,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  cartBg: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '800',
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    marginHorizontal: 10,
  },
});
