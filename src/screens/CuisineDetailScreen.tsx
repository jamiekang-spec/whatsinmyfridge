import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import { getCuisineById, listRecipesByCuisine } from '../lib/recipes';
import Chip from '../components/Chip';
import Button from '../components/Button';
import type { ExploreStackParamList } from '../navigation/ExploreStack';
import type { Cuisine, Recipe } from '../types/models';

type Props = NativeStackScreenProps<ExploreStackParamList, 'CuisineDetail'>;

export default function CuisineDetailScreen({ route, navigation }: Props) {
  const { cuisineId } = route.params;
  const { colors, spacing, radius, typography } = useTheme();

  const [cuisine, setCuisine] = useState<Cuisine | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cuisineData, recipeData] = await Promise.all([
        getCuisineById(cuisineId),
        listRecipesByCuisine(cuisineId),
      ]);
      setCuisine(cuisineData);
      setRecipes(recipeData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cuisine');
    } finally {
      setLoading(false);
    }
  }, [cuisineId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (error || !cuisine) {
    return (
      <SafeAreaView style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[typography.body, { color: colors.danger, marginBottom: spacing.md }]}>
          {error ?? 'Cuisine not found'}
        </Text>
        <Button title="Retry" onPress={load} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={[typography.title, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          {cuisine.name}
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
          {cuisine.summary}
        </Text>

        <Text style={[typography.heading, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          Staple ingredients
        </Text>
        <View style={[styles.chipRow, { marginBottom: spacing.lg }]}>
          {cuisine.staples.map((s) => (
            <Chip key={s} label={s} />
          ))}
        </View>

        <Text style={[typography.heading, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          Common techniques
        </Text>
        <View style={[styles.chipRow, { marginBottom: spacing.lg }]}>
          {cuisine.techniques.map((t) => (
            <Chip key={t} label={t} />
          ))}
        </View>

        <Text style={[typography.heading, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          Recipes ({recipes.length})
        </Text>
        {recipes.map((recipe) => (
          <Pressable
            key={recipe.id}
            onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
            style={[
              styles.recipeCard,
              { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
            ]}
          >
            <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{recipe.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  recipeCard: {},
});
