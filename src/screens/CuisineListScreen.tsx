import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import { listCuisines } from '../lib/recipes';
import Button from '../components/Button';
import type { ExploreStackParamList } from '../navigation/ExploreStack';
import type { Cuisine } from '../types/models';

type Props = NativeStackScreenProps<ExploreStackParamList, 'CuisineList'>;

export default function CuisineListScreen({ navigation }: Props) {
  const { colors, spacing, radius, typography } = useTheme();
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCuisines(await listCuisines());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cuisines');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
        <Text style={[typography.title, { color: colors.textPrimary }]}>Explore Cuisines</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
          Learn staple ingredients and techniques from around the world.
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
      ) : (
        <FlatList
          data={cuisines}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate('CuisineDetail', { cuisineId: item.id })}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
              ]}
            >
              <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{item.name}</Text>
              <Text
                style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}
                numberOfLines={2}
              >
                {item.summary}
              </Text>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: {},
});
