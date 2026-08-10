import AsyncStorage from '@react-native-async-storage/async-storage';
import { FoodEntry, NutritionGoals } from './types';

const KEYS = {
  goals: 'cutai:goals',
  entries: 'cutai:entries',
  apiKey: 'cutai:apiKey',
} as const;

export async function loadGoals(): Promise<NutritionGoals | null> {
  const raw = await AsyncStorage.getItem(KEYS.goals);
  return raw ? (JSON.parse(raw) as NutritionGoals) : null;
}

export async function saveGoals(goals: NutritionGoals): Promise<void> {
  await AsyncStorage.setItem(KEYS.goals, JSON.stringify(goals));
}

export async function loadEntries(): Promise<FoodEntry[]> {
  const raw = await AsyncStorage.getItem(KEYS.entries);
  return raw ? (JSON.parse(raw) as FoodEntry[]) : [];
}

export async function saveEntries(entries: FoodEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.entries, JSON.stringify(entries));
}

export async function loadApiKey(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.apiKey);
}

export async function saveApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.apiKey, key);
}

export async function clearApiKey(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.apiKey);
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.goals, KEYS.entries, KEYS.apiKey]);
}
