import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { MacroSummary } from '../types/models';

type Props = {
  macros: MacroSummary;
};

export default function MacroSummaryCard({ macros }: Props) {
  const { colors, spacing, radius, typography } = useTheme();

  const items: Array<{ label: string; value: string }> = [
    { label: 'Calories', value: `${Math.round(macros.calories)}` },
    { label: 'Protein', value: `${Math.round(macros.proteinGrams)}g` },
    { label: 'Carbs', value: `${Math.round(macros.carbsGrams)}g` },
    { label: 'Fat', value: `${Math.round(macros.fatGrams)}g` },
  ];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md },
      ]}
    >
      {items.map((item) => (
        <View key={item.label} style={styles.item}>
          <Text style={[typography.title, { color: colors.primary }]}>{item.value}</Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    alignItems: 'center',
    flex: 1,
  },
});
