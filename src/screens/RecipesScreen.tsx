import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import { listIngredients } from '../lib/ingredients';
import { listCuisines, listRecipes } from '../lib/recipes';
import { matchRecipes } from '../lib/recipeMatching';
import RecipeListItem from '../components/RecipeListItem';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import type { RecipesStackParamList } from '../navigation/RecipesStack';
import type { RecipeMatch, Cuisine } from '../types/models';

type Props = NativeStackScreenProps<RecipesStackParamList, 'RecipesList'>;

export default function RecipesScreen({ navigation }: Props) {
  const { colors, spacing, typography } = useTheme();
  const [matches, setMatches] = useState<RecipeMatch[]>([]);
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pantry, recipes, cuisineList] = await Promise.all([
        listIngredients(),
        listRecipes(),
        listCuisines(),
      ]);
      setMatches(matchRecipes(recipes, pantry));
      setCuisines(cuisineList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load recipes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cuisineNameById = useMemo(() => new Map(cuisines.map((c) => [c.id, c.name])), [cuisines]);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return matches;
    return matches.filter((m) => {
      const cuisineName = cuisineNameById.get(m.recipe.cuisineId) ?? '';
      return m.recipe.name.toLowerCase().includes(q) || cuisineName.toLowerCase().includes(q);
    });
  }, [matches, query, cuisineNameById]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
        <Text style={[typography.title, { color: colors.textPrimary }]}>Recipes</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
          Ranked by what's already in your fridge
        </Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : error ? (
        <View style={[styles.centered, { paddingHorizontal: spacing.lg }]}>
          <Text style={[typography.body, { color: colors.danger, textAlign: 'center', marginBottom: spacing.md }]}>
            {error}
          </Text>
          <Button title="Retry" onPress={load} />
        </View>
      ) : matches.length === 0 ? (
        <View style={[styles.centered, { paddingHorizontal: spacing.lg }]}>
          <Ionicons name="restaurant-outline" size={40} color={colors.textMuted} style={{ marginBottom: spacing.md }} />
          <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            No recipes available yet.
          </Text>
        </View>
      ) : (
        <>
          <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Search recipes or cuisines" />
          </View>
          {filteredMatches.length === 0 ? (
            <View style={[styles.centered, { paddingHorizontal: spacing.lg }]}>
              <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
                No recipes match "{query}".
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredMatches}
              keyExtractor={(item) => item.recipe.id}
              contentContainerStyle={{ padding: spacing.lg }}
              renderItem={({ item }) => (
                <RecipeListItem
                  match={item}
                  cuisineName={cuisineNameById.get(item.recipe.cuisineId)}
                  onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.recipe.id })}
                />
              )}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
