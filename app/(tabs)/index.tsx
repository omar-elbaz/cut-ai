import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EntryRow } from '../../components/EntryRow';
import { MacroBar } from '../../components/MacroBar';
import { ProgressRing } from '../../components/ProgressRing';
import { colors, radius, spacing } from '../../lib/theme';
import { useNutrition } from '../../lib/nutrition-store';

function todayLabel(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export default function TodayScreen() {
  const router = useRouter();
  const { ready, goals, todayEntries, todayTotals, removeEntry } = useNutrition();

  if (!ready) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.date}>{todayLabel()}</Text>
          <Text style={styles.title}>Today</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.ringWrap}>
            <ProgressRing consumed={todayTotals.calories} goal={goals.calories} />
          </View>
          <View style={styles.macroRow}>
            <MacroBar label="Protein" color={colors.protein} consumed={todayTotals.proteinG} goal={goals.proteinG} />
            <View style={{ width: spacing.md }} />
            <MacroBar label="Carbs" color={colors.carbs} consumed={todayTotals.carbsG} goal={goals.carbsG} />
            <View style={{ width: spacing.md }} />
            <MacroBar label="Fat" color={colors.fat} consumed={todayTotals.fatG} goal={goals.fatG} />
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Logged today</Text>
          <Text style={styles.sectionCount}>{todayEntries.length}</Text>
        </View>

        {todayEntries.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Nothing logged yet. Tap + to add what you ate.</Text>
          </View>
        ) : (
          todayEntries.map((entry) => <EntryRow key={entry.id} entry={entry} onDelete={removeEntry} />)
        )}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => router.push('/add-entry')}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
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
  header: {
    marginBottom: spacing.md,
  },
  date: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '700',
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  ringWrap: {
    marginBottom: spacing.lg,
  },
  macroRow: {
    flexDirection: 'row',
    width: '100%',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  sectionCount: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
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
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 58,
    height: 58,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabText: {
    fontSize: 30,
    color: colors.background,
    fontWeight: '600',
    lineHeight: 32,
  },
});
