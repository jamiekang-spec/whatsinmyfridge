import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { useAuth } from '../lib/AuthProvider';
import { addIngredient, deleteIngredient, listIngredients } from '../lib/ingredients';
import IngredientRow from '../components/IngredientRow';
import AddIngredientModal from '../components/AddIngredientModal';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import type { Ingredient } from '../types/models';

export default function FridgeScreen() {
  const { colors, spacing, typography } = useTheme();
  const { signOut } = useAuth();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setIngredients(await listIngredients());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ingredients');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (input: { name: string; quantity: number; unit: string; expiresOn: string | null }) => {
    const created = await addIngredient(input);
    setIngredients((prev) => [created, ...prev]);
  };

  const handleDelete = async (id: string) => {
    const previous = ingredients;
    setIngredients((prev) => prev.filter((i) => i.id !== id));
    try {
      await deleteIngredient(id);
    } catch (err) {
      setIngredients(previous);
      setError(err instanceof Error ? err.message : 'Failed to delete ingredient');
    }
  };

  const filteredIngredients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ingredients;
    return ingredients.filter((i) => i.name.toLowerCase().includes(q));
  }, [ingredients, query]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View>
          <Text style={[typography.title, { color: colors.textPrimary }]}>My Fridge</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
            {ingredients.length} item{ingredients.length === 1 ? '' : 's'} catalogued
          </Text>
        </View>
        <Pressable onPress={signOut} hitSlop={8} accessibilityRole="button" accessibilityLabel="Sign out">
          <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
        </Pressable>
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
      ) : ingredients.length === 0 ? (
        <View style={[styles.centered, { paddingHorizontal: spacing.lg }]}>
          <Ionicons name="snow-outline" size={40} color={colors.textMuted} style={{ marginBottom: spacing.md }} />
          <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            Nothing catalogued yet. Add your first ingredient to get recipe ideas.
          </Text>
        </View>
      ) : (
        <>
          <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Search your fridge" />
          </View>
          {filteredIngredients.length === 0 ? (
            <View style={[styles.centered, { paddingHorizontal: spacing.lg }]}>
              <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
                No ingredients match "{query}".
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredIngredients}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: spacing.lg }}
              renderItem={({ item }) => <IngredientRow ingredient={item} onDelete={handleDelete} />}
            />
          )}
        </>
      )}

      <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
        <Button title="Add ingredient" onPress={() => setModalVisible(true)} />
      </View>

      <AddIngredientModal visible={modalVisible} onClose={() => setModalVisible(false)} onSubmit={handleAdd} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
