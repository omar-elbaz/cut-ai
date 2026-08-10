export type NutritionGoals = {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type FoodItem = {
  name: string;
  quantity: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type FoodEntry = {
  id: string;
  description: string;
  timestamp: string; // ISO string
  items: FoodItem[];
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  confidence: 'low' | 'medium' | 'high';
  assumptions: string;
};

export type NutritionEstimate = {
  items: FoodItem[];
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  confidence: 'low' | 'medium' | 'high';
  assumptions: string;
};

export const DEFAULT_GOALS: NutritionGoals = {
  calories: 2200,
  proteinG: 150,
  carbsG: 220,
  fatG: 70,
};
