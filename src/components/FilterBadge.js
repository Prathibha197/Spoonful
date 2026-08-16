import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function FilterBadge({ label, selected, onPress, count }) {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.badge,
        {
          backgroundColor: selected ? theme.colors.primary : theme.colors.card,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
        }
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: selected ? theme.colors.white : theme.colors.textSecondary,
            fontWeight: selected ? '700' : '500',
          }
        ]}
      >
        {label}
        {count !== undefined && count > 0 ? ` (${count})` : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    marginVertical: 4,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  text: {
    fontSize: 12,
  },
});
