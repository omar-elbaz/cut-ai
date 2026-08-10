import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { analyzeMeal, ClaudeApiError } from '../lib/claude';
import { useNutrition } from '../lib/nutrition-store';
import { colors, radius, spacing } from '../lib/theme';
import { NutritionEstimate } from '../lib/types';

const EXAMPLES = ['2 scrambled eggs with toast', 'chicken burrito bowl from chipotle', 'a banana and a coffee with milk'];

const CONFIDENCE_COLOR: Record<NutritionEstimate['confidence'], string> = {
  high: colors.success,
  medium: colors.fat,
  low: colors.danger,
};

export default function AddEntryScreen() {
  const router = useRouter();
  const { apiKey, addEntry } = useNutrition();

  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<NutritionEstimate | null>(null);
  const [saving, setSaving] = useState(false);

  const canAnalyze = description.trim().length > 0 && !loading;

  const handleAnalyze = async () => {
    if (!apiKey) {
      setError('Add your Anthropic API key in Settings before logging food.');
      return;
    }
    setLoading(true);
    setError(null);
    setEstimate(null);
    try {
      const result = await analyzeMeal(description.trim(), apiKey);
      setEstimate(result);
    } catch (err) {
      const message = err instanceof ClaudeApiError ? err.message : 'Something went wrong. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!estimate) return;
    setSaving(true);
    await addEntry(description.trim(), estimate);
    router.back();
  };

  const handleEdit = () => {
    setEstimate(null);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Log food</Text>
          <View style={{ width: 52 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>What did you eat?</Text>
          <TextInput
            style={styles.textArea}
            value={description}
            onChangeText={setDescription}
            placeholder="e.g. two scrambled eggs, a slice of sourdough toast with butter, and black coffee"
            placeholderTextColor={colors.textMuted}
            multiline
            editable={!estimate}
          />

          {!description && (
            <View style={styles.examples}>
              {EXAMPLES.map((ex) => (
                <Pressable key={ex} style={styles.exampleChip} onPress={() => setDescription(ex)}>
                  <Text style={styles.exampleText}>{ex}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {!estimate && (
            <Pressable style={[styles.analyzeButton, !canAnalyze && styles.buttonDisabled]} onPress={handleAnalyze} disabled={!canAnalyze}>
              {loading ? <ActivityIndicator color={colors.background} /> : <Text style={styles.analyzeButtonText}>Analyze</Text>}
            </Pressable>
          )}

          {estimate && (
            <View style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <Text style={styles.resultTitle}>Estimate</Text>
                <View style={[styles.confidenceBadge, { borderColor: CONFIDENCE_COLOR[estimate.confidence] }]}>
                  <Text style={[styles.confidenceText, { color: CONFIDENCE_COLOR[estimate.confidence] }]}>
                    {estimate.confidence} confidence
                  </Text>
                </View>
              </View>

              {estimate.items.map((item, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemQty}>{item.quantity}</Text>
                  </View>
                  <Text style={styles.itemCalories}>{item.calories} cal</Text>
                </View>
              ))}

              <View style={styles.totalsRow}>
                <Text style={styles.totalsCalories}>{estimate.totalCalories} cal</Text>
                <Text style={styles.totalsMacros}>
                  P{estimate.totalProteinG}g · C{estimate.totalCarbsG}g · F{estimate.totalFatG}g
                </Text>
              </View>

              {!!estimate.assumptions && <Text style={styles.assumptions}>{estimate.assumptions}</Text>}

              <View style={styles.resultActions}>
                <Pressable style={styles.secondaryButton} onPress={handleEdit}>
                  <Text style={styles.secondaryButtonText}>Edit description</Text>
                </Pressable>
                <Pressable style={styles.confirmButton} onPress={handleConfirm} disabled={saving}>
                  {saving ? <ActivityIndicator color={colors.background} /> : <Text style={styles.confirmButtonText}>Log it</Text>}
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cancel: {
    color: colors.textSecondary,
    fontSize: 15,
    width: 52,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  textArea: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.textPrimary,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  examples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  exampleChip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  exampleText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  errorBox: {
    backgroundColor: 'rgba(248,113,113,0.12)',
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
  },
  analyzeButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  analyzeButtonText: {
    color: colors.background,
    fontWeight: '700',
    fontSize: 16,
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  resultTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  confidenceBadge: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  confidenceText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  itemQty: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 1,
  },
  itemCalories: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  totalsCalories: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  totalsMacros: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  assumptions: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  resultActions: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
  confirmButton: {
    flex: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    backgroundColor: colors.accent,
  },
  confirmButtonText: {
    color: colors.background,
    fontWeight: '700',
    fontSize: 14,
  },
});
