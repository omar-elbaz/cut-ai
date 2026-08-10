import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { FoodEntry } from '../lib/types';
import { colors, radius, spacing } from '../lib/theme';

type Props = {
  entry: FoodEntry;
  onDelete: (id: string) => void;
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function EntryRow({ entry, onDelete }: Props) {
  const confirmDelete = () => {
    Alert.alert('Remove entry', `Remove "${entry.description}" from today's log?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onDelete(entry.id) },
    ]);
  };

  return (
    <Pressable onLongPress={confirmDelete} style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.description} numberOfLines={1}>
          {entry.description}
        </Text>
        <Text style={styles.meta}>
          {formatTime(entry.timestamp)} · P{entry.proteinG} C{entry.carbsG} F{entry.fatG}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.calories}>{entry.calories}</Text>
        <Text style={styles.caloriesUnit}>cal</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  left: {
    flex: 1,
    marginRight: spacing.sm,
  },
  description: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  calories: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  caloriesUnit: {
    fontSize: 11,
    color: colors.textMuted,
  },
});
