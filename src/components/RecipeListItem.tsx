import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { RecipeMatch } from '../types/models';

type Props = {
  match: RecipeMatch;
  cuisineName?: string;
  onPress: () => void;
};

export default function RecipeListItem({ match, cuisineName, onPress }: Props) {
  const { colors, spacing, radius, typography } = useTheme();
  const { recipe, missing } = match;
  const canMake = missing.length === 0;

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{recipe.name}</Text>
        {cuisineName ? (
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>{cuisineName}</Text>
        ) : null}
      </View>
      <View
        style={[
          styles.badge,
          { backgroundColor: canMake ? colors.successSoft : colors.warningSoft, borderRadius: radius.pill },
        ]}
      >
        <Text style={[typography.caption, { color: canMake ? colors.success : colors.warning }]}>
          {canMake ? 'Ready to make' : `Missing ${missing.length}`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
