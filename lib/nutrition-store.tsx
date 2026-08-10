import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as storage from './storage';
import { DEFAULT_GOALS, FoodEntry, NutritionEstimate, NutritionGoals } from './types';

type NutritionStore = {
  ready: boolean;
  goals: NutritionGoals;
  entries: FoodEntry[];
  apiKey: string | null;
  todayEntries: FoodEntry[];
  todayTotals: { calories: number; proteinG: number; carbsG: number; fatG: number };
  setGoals: (goals: NutritionGoals) => Promise<void>;
  addEntry: (description: string, estimate: NutritionEstimate) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  setApiKey: (key: string) => Promise<void>;
  clearData: () => Promise<void>;
};

const NutritionContext = createContext<NutritionStore | null>(null);

function isSameDay(isoA: string, isoB: string): boolean {
  const a = new Date(isoA);
  const b = new Date(isoB);
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function NutritionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [goals, setGoalsState] = useState<NutritionGoals>(DEFAULT_GOALS);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [apiKey, setApiKeyState] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [loadedGoals, loadedEntries, loadedKey] = await Promise.all([
        storage.loadGoals(),
        storage.loadEntries(),
        storage.loadApiKey(),
      ]);
      if (loadedGoals) setGoalsState(loadedGoals);
      setEntries(loadedEntries);
      setApiKeyState(loadedKey);
      setReady(true);
    })();
  }, []);

  const setGoals = useCallback(async (next: NutritionGoals) => {
    setGoalsState(next);
    await storage.saveGoals(next);
  }, []);

  const addEntry = useCallback(async (description: string, estimate: NutritionEstimate) => {
    const entry: FoodEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      description,
      timestamp: new Date().toISOString(),
      items: estimate.items,
      calories: estimate.totalCalories,
      proteinG: estimate.totalProteinG,
      carbsG: estimate.totalCarbsG,
      fatG: estimate.totalFatG,
      confidence: estimate.confidence,
      assumptions: estimate.assumptions,
    };
    setEntries((prev) => {
      const next = [entry, ...prev];
      storage.saveEntries(next);
      return next;
    });
  }, []);

  const removeEntry = useCallback(async (id: string) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      storage.saveEntries(next);
      return next;
    });
  }, []);

  const setApiKey = useCallback(async (key: string) => {
    setApiKeyState(key);
    await storage.saveApiKey(key);
  }, []);

  const clearData = useCallback(async () => {
    await storage.clearAllData();
    setGoalsState(DEFAULT_GOALS);
    setEntries([]);
    setApiKeyState(null);
  }, []);

  const todayEntries = useMemo(() => {
    const now = new Date().toISOString();
    return entries.filter((e) => isSameDay(e.timestamp, now));
  }, [entries]);

  const todayTotals = useMemo(
    () =>
      todayEntries.reduce(
        (acc, e) => ({
          calories: acc.calories + e.calories,
          proteinG: acc.proteinG + e.proteinG,
          carbsG: acc.carbsG + e.carbsG,
          fatG: acc.fatG + e.fatG,
        }),
        { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      ),
    [todayEntries],
  );

  const value = useMemo(
    () => ({
      ready,
      goals,
      entries,
      apiKey,
      todayEntries,
      todayTotals,
      setGoals,
      addEntry,
      removeEntry,
      setApiKey,
      clearData,
    }),
    [ready, goals, entries, apiKey, todayEntries, todayTotals, setGoals, addEntry, removeEntry, setApiKey, clearData],
  );

  return <NutritionContext.Provider value={value}>{children}</NutritionContext.Provider>;
}

export function useNutrition(): NutritionStore {
  const ctx = useContext(NutritionContext);
  if (!ctx) throw new Error('useNutrition must be used within a NutritionProvider');
  return ctx;
}
