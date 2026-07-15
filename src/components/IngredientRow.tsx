import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { expiryStatus, formatExpiry } from '../lib/dates';
import { formatQuantity } from '../lib/format';
import type { Ingredient } from '../types/models';

type Props = {
  ingredient: Ingredient;
  onDelete: (id: string) => void;
};

export default function IngredientRow({ ingredient, onDelete }: Props) {
  const { colors, spacing, radius, typography } = useTheme();
  const status = expiryStatus(ingredient.expiresOn);

  const statusColor = {
    expired: colors.danger,
    soon: colors.warning,
    fresh: colors.success,
    none: colors.textMuted,
  }[status];

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          padding: spacing.md,
          marginBottom: spacing.sm,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{ingredient.name}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
          {formatQuantity(ingredient.quantity, ingredient.unit)}
        </Text>
        <Text style={[typography.caption, { color: statusColor, marginTop: 2 }]}>
          {formatExpiry(ingredient.expiresOn)}
        </Text>
      </View>
      <Pressable
        onPress={() => onDelete(ingredient.id)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${ingredient.name}`}
      >
        <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
