import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EntryRow } from '../../components/EntryRow';
import { useNutrition } from '../../lib/nutrition-store';
import { FoodEntry } from '../../lib/types';
import { colors, radius, spacing } from '../../lib/theme';

type DayGroup = {
  dateKey: string;
  label: string;
  entries: FoodEntry[];
  calories: number;
};

function dateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function dayLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (dateKey(iso) === dateKey(today.toISOString())) return 'Today';
  if (dateKey(iso) === dateKey(yesterday.toISOString())) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function HistoryScreen() {
  const { ready, entries, goals, removeEntry } = useNutrition();

  const groups = useMemo<DayGroup[]>(() => {
    const map = new Map<string, DayGroup>();
    for (const entry of entries) {
      const key = dateKey(entry.timestamp);
      if (!map.has(key)) {
        map.set(key, { dateKey: key, label: dayLabel(entry.timestamp), entries: [], calories: 0 });
      }
      const group = map.get(key)!;
      group.entries.push(entry);
      group.calories += entry.calories;
    }
    return Array.from(map.values()).sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1));
  }, [entries]);

  if (!ready) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>History</Text>

        {groups.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No entries yet. Your logged days will show up here.</Text>
          </View>
        ) : (
          groups.map((group) => {
            const diff = group.calories - goals.calories;
            const overGoal = diff > 0;
            return (
              <View key={group.dateKey} style={styles.group}>
                <View style={styles.groupHeader}>
                  <Text style={styles.groupLabel}>{group.label}</Text>
                  <Text style={[styles.groupTotal, overGoal ? styles.over : styles.under]}>
                    {group.calories} cal · {overGoal ? '+' : ''}
                    {diff} vs goal
                  </Text>
                </View>
                {group.entries.map((entry) => (
                  <EntryRow key={entry.id} entry={entry} onDelete={removeEntry} />
                ))}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  group: {
    marginBottom: spacing.lg,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  groupLabel: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  groupTotal: {
    fontSize: 12,
    fontWeight: '600',
  },
  over: {
    color: colors.danger,
  },
  under: {
    color: colors.success,
  },
  empty: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 14,
  },
});
