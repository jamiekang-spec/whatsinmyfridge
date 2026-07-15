import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Linking, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { addWasteLog, listWasteLogs } from '../lib/wasteLogs';
import { wasteBenchmarks } from '../data/wasteBenchmarks';
import { formatQuantity } from '../lib/format';
import LogWasteModal from '../components/LogWasteModal';
import Button from '../components/Button';
import type { WasteLogEntry } from '../types/models';

export default function WasteStatsScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const [logs, setLogs] = useState<WasteLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setLogs(await listWasteLogs());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load waste logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (input: { ingredientName: string; quantity: number; unit: string; estimatedCost: number | null }) => {
    const created = await addWasteLog(input);
    setLogs((prev) => [created, ...prev]);
  };

  const totals = useMemo(() => {
    const totalCost = logs.reduce((sum, l) => sum + (l.estimatedCost ?? 0), 0);
    return { count: logs.length, totalCost };
  }, [logs]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={[typography.title, { color: colors.textPrimary }]}>Waste Stats</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
          Log what you throw out to track your own trends.
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.lg }} />
        ) : error ? (
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.body, { color: colors.danger, marginBottom: spacing.md }]}>{error}</Text>
            <Button title="Retry" onPress={load} />
          </View>
        ) : (
          <View
            style={[
              styles.statsRow,
              { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.lg },
            ]}
          >
            <View style={styles.statItem}>
              <Text style={[typography.title, { color: colors.primary }]}>{totals.count}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Items logged</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[typography.title, { color: colors.primary }]}>${totals.totalCost.toFixed(2)}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Estimated cost</Text>
            </View>
          </View>
        )}

        <Button title="Log wasted food" onPress={() => setModalVisible(true)} />

        <Text style={[typography.heading, { color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm }]}>
          How you compare
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginBottom: spacing.md }]}>
          Real research on young adult and college food waste, for context.
        </Text>
        {wasteBenchmarks.map((b) => (
          <Pressable
            key={b.stat}
            onPress={() => Linking.openURL(b.sourceUrl)}
            accessibilityRole="link"
            accessibilityLabel={`${b.stat}: ${b.detail} Source: ${b.source}`}
            style={[
              styles.benchmarkCard,
              { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
            ]}
          >
            <Text style={[typography.bodyStrong, { color: colors.primary }]}>{b.stat}</Text>
            <Text style={[typography.body, { color: colors.textPrimary, marginTop: 2 }]}>{b.detail}</Text>
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>{b.source}</Text>
          </Pressable>
        ))}

        {logs.length > 0 ? (
          <>
            <Text style={[typography.heading, { color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm }]}>
              Recent log
            </Text>
            {logs.slice(0, 10).map((log) => (
              <View
                key={log.id}
                style={[
                  styles.logRow,
                  { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
                ]}
              >
                <Text style={[typography.body, { color: colors.textPrimary }]}>
                  {log.ingredientName} ({formatQuantity(log.quantity, log.unit)})
                </Text>
                {log.estimatedCost != null ? (
                  <Text style={[typography.caption, { color: colors.textMuted }]}>${log.estimatedCost.toFixed(2)}</Text>
                ) : null}
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>

      <LogWasteModal visible={modalVisible} onClose={() => setModalVisible(false)} onSubmit={handleAdd} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  benchmarkCard: {},
  logRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
