import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import { getRecipeById } from '../lib/recipes';
import { listIngredients } from '../lib/ingredients';
import { ingredientMatches } from '../lib/recipeMatching';
import { getRecipeMacros } from '../lib/recipeMacros';
import { formatQuantity } from '../lib/format';
import MacroSummaryCard from '../components/MacroSummaryCard';
import Button from '../components/Button';
import type { RecipeDetailParams } from '../navigation/types';
import type { Ingredient, MacroSummary, Recipe } from '../types/models';

type Props = NativeStackScreenProps<RecipeDetailParams, 'RecipeDetail'>;

export default function RecipeDetailScreen({ route }: Props) {
  const { recipeId } = route.params;
  const { colors, spacing, radius, typography } = useTheme();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [pantry, setPantry] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [macros, setMacros] = useState<MacroSummary | null>(null);
  const [macrosLoading, setMacrosLoading] = useState(false);
  const [macrosError, setMacrosError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [recipeData, pantryData] = await Promise.all([getRecipeById(recipeId), listIngredients()]);
      setRecipe(recipeData);
      setPantry(pantryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load recipe');
    } finally {
      setLoading(false);
    }
  }, [recipeId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleComputeMacros = async () => {
    if (!recipe) return;
    setMacrosLoading(true);
    setMacrosError(null);
    try {
      setMacros(await getRecipeMacros(recipe));
    } catch (err) {
      setMacrosError(err instanceof Error ? err.message : 'Failed to compute macros');
    } finally {
      setMacrosLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (error || !recipe) {
    return (
      <SafeAreaView style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[typography.body, { color: colors.danger, marginBottom: spacing.md }]}>
          {error ?? 'Recipe not found'}
        </Text>
        <Button title="Retry" onPress={load} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={[typography.title, { color: colors.textPrimary, marginBottom: spacing.lg }]}>{recipe.name}</Text>

        {macros ? (
          <View style={{ marginBottom: spacing.lg }}>
            <MacroSummaryCard macros={macros} />
          </View>
        ) : (
          <View style={{ marginBottom: spacing.lg }}>
            <Button
              title={macrosLoading ? 'Calculating macros…' : 'Calculate macros'}
              variant="secondary"
              onPress={handleComputeMacros}
              loading={macrosLoading}
            />
            {macrosError ? (
              <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xs }]}>{macrosError}</Text>
            ) : null}
          </View>
        )}

        <Text style={[typography.heading, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          Ingredients
        </Text>
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.md,
            padding: spacing.md,
            marginBottom: spacing.lg,
          }}
        >
          {recipe.ingredients.map((ing, idx) => {
            const have = pantry.some((p) => ingredientMatches(p.name, ing.ingredientName));
            return (
              <View
                key={`${ing.ingredientName}-${idx}`}
                style={[styles.ingredientRow, { marginBottom: idx === recipe.ingredients.length - 1 ? 0 : spacing.sm }]}
                accessibilityLabel={`${formatQuantity(ing.quantity, ing.unit)} ${ing.ingredientName}, ${have ? 'in your fridge' : 'not in your fridge'}`}
              >
                <Ionicons
                  name={have ? 'checkmark-circle' : 'ellipse-outline'}
                  size={18}
                  color={have ? colors.success : colors.textMuted}
                  style={{ marginRight: spacing.sm }}
                />
                <Text style={[typography.body, { color: colors.textPrimary, flex: 1 }]}>
                  {formatQuantity(ing.quantity, ing.unit)} {ing.ingredientName}
                </Text>
              </View>
            );
          })}
        </View>

        <Text style={[typography.heading, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          Instructions
        </Text>
        {recipe.instructions.map((step, idx) => (
          <View key={idx} style={{ flexDirection: 'row', marginBottom: spacing.md }}>
            <Text style={[typography.bodyStrong, { color: colors.primary, marginRight: spacing.sm }]}>
              {idx + 1}.
            </Text>
            <Text style={[typography.body, { color: colors.textPrimary, flex: 1 }]}>{step}</Text>
          </View>
        ))}

        {recipe.sourceAttribution ? (
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.md }]}>
            {recipe.sourceAttribution}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
  ingredientRow: { flexDirection: 'row', alignItems: 'center' },
});
