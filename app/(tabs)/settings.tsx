import React, { useEffect, useState } from 'react';
import {
  Alert,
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
import { useNutrition } from '../../lib/nutrition-store';
import { colors, radius, spacing } from '../../lib/theme';

function Field({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  secureTextEntry = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'numeric';
  secureTextEntry?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

export default function SettingsScreen() {
  const { ready, goals, apiKey, setGoals, setApiKey, clearData } = useNutrition();

  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [key, setKey] = useState('');

  useEffect(() => {
    if (!ready) return;
    setCalories(String(goals.calories));
    setProtein(String(goals.proteinG));
    setCarbs(String(goals.carbsG));
    setFat(String(goals.fatG));
    setKey(apiKey ?? '');
  }, [ready]);

  if (!ready) return null;

  const saveGoals = async () => {
    const parsed = {
      calories: Math.max(0, parseInt(calories, 10) || 0),
      proteinG: Math.max(0, parseInt(protein, 10) || 0),
      carbsG: Math.max(0, parseInt(carbs, 10) || 0),
      fatG: Math.max(0, parseInt(fat, 10) || 0),
    };
    await setGoals(parsed);
    Alert.alert('Saved', 'Your daily goals have been updated.');
  };

  const saveKey = async () => {
    await setApiKey(key.trim());
    Alert.alert('Saved', 'Your Anthropic API key has been saved on this device.');
  };

  const confirmClear = () => {
    Alert.alert('Clear all data', 'This removes all logged food, your goals, and your API key from this device. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear everything', style: 'destructive', onPress: () => clearData() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Settings</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Daily goals</Text>
            <Field label="Calories" value={calories} onChangeText={setCalories} keyboardType="numeric" />
            <Field label="Protein (g)" value={protein} onChangeText={setProtein} keyboardType="numeric" />
            <Field label="Carbs (g)" value={carbs} onChangeText={setCarbs} keyboardType="numeric" />
            <Field label="Fat (g)" value={fat} onChangeText={setFat} keyboardType="numeric" />
            <Pressable style={styles.button} onPress={saveGoals}>
              <Text style={styles.buttonText}>Save goals</Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Anthropic API key</Text>
            <Text style={styles.help}>
              Meal descriptions are sent directly from this device to the Anthropic API using this key. Get a key at
              console.anthropic.com.
            </Text>
            <Field label="API key" value={key} onChangeText={setKey} secureTextEntry placeholder="sk-ant-..." />
            <Pressable style={styles.button} onPress={saveKey}>
              <Text style={styles.buttonText}>Save API key</Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Pressable style={styles.dangerButton} onPress={confirmClear}>
              <Text style={styles.dangerButtonText}>Clear all data</Text>
            </Pressable>
          </View>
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
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  help: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: spacing.md,
    lineHeight: 17,
  },
  field: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    color: colors.textPrimary,
    fontSize: 15,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  buttonText: {
    color: colors.background,
    fontWeight: '700',
    fontSize: 15,
  },
  dangerButton: {
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  dangerButtonText: {
    color: colors.danger,
    fontWeight: '700',
    fontSize: 15,
  },
});
