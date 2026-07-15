import AsyncStorage from '@react-native-async-storage/async-storage';
import { MacroSummary } from '../types/models';

const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';
const API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY;
const CACHE_PREFIX = 'nutrition-cache:';
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days — USDA reference data barely changes

const NUTRIENT_NUMBERS = {
  calories: '208',
  protein: '203',
  carbs: '205',
  fat: '204',
} as const;

type UsdaFoodNutrient = {
  nutrientNumber: string;
  value: number;
};

type UsdaSearchResult = {
  foods: Array<{ fdcId: number; foodNutrients: UsdaFoodNutrient[] }>;
};

type CacheEntry = { macrosPer100g: MacroSummary; cachedAt: number };

function extractMacrosPer100g(nutrients: UsdaFoodNutrient[]): MacroSummary {
  const byNumber = new Map(nutrients.map((n) => [n.nutrientNumber, n.value]));
  return {
    calories: byNumber.get(NUTRIENT_NUMBERS.calories) ?? 0,
    proteinGrams: byNumber.get(NUTRIENT_NUMBERS.protein) ?? 0,
    carbsGrams: byNumber.get(NUTRIENT_NUMBERS.carbs) ?? 0,
    fatGrams: byNumber.get(NUTRIENT_NUMBERS.fat) ?? 0,
  };
}

async function readCache(key: string): Promise<MacroSummary | null> {
  const raw = await AsyncStorage.getItem(CACHE_PREFIX + key);
  if (!raw) return null;
  const entry: CacheEntry = JSON.parse(raw);
  if (Date.now() - entry.cachedAt > CACHE_TTL_MS) return null;
  return entry.macrosPer100g;
}

async function writeCache(key: string, macrosPer100g: MacroSummary): Promise<void> {
  const entry: CacheEntry = { macrosPer100g, cachedAt: Date.now() };
  await AsyncStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
}

/** Looks up macros per 100g for a raw ingredient name, preferring USDA's unbranded reference data. */
export async function getMacrosPer100g(ingredientName: string): Promise<MacroSummary | null> {
  const cacheKey = ingredientName.trim().toLowerCase();
  const cached = await readCache(cacheKey);
  if (cached) return cached;

  if (!API_KEY) {
    throw new Error('EXPO_PUBLIC_USDA_API_KEY is not set. Add it to your .env file.');
  }

  const params = new URLSearchParams({
    api_key: API_KEY,
    query: cacheKey,
    dataType: 'Foundation,SR Legacy',
    pageSize: '1',
  });

  const response = await fetch(`${USDA_BASE_URL}/foods/search?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`USDA lookup failed for "${ingredientName}": ${response.status}`);
  }

  const data: UsdaSearchResult = await response.json();
  const match = data.foods[0];
  if (!match) return null;

  const macrosPer100g = extractMacrosPer100g(match.foodNutrients);
  await writeCache(cacheKey, macrosPer100g);
  return macrosPer100g;
}

const GRAMS_PER_UNIT: Record<string, number> = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  oz: 28.35,
  lb: 453.6,
  ml: 1, // approximation: treats ml as g for water-density ingredients
  l: 1000,
};

/** Scales per-100g macros to a given quantity/unit. Falls back to per-100g if the unit isn't a weight/volume we recognize. */
export function scaleMacros(macrosPer100g: MacroSummary, quantity: number, unit: string): MacroSummary {
  const gramsPerUnit = GRAMS_PER_UNIT[unit.trim().toLowerCase()];
  const totalGrams = gramsPerUnit ? quantity * gramsPerUnit : 100;
  const factor = totalGrams / 100;

  return {
    calories: macrosPer100g.calories * factor,
    proteinGrams: macrosPer100g.proteinGrams * factor,
    carbsGrams: macrosPer100g.carbsGrams * factor,
    fatGrams: macrosPer100g.fatGrams * factor,
  };
}

export function sumMacros(items: MacroSummary[]): MacroSummary {
  return items.reduce(
    (total, m) => ({
      calories: total.calories + m.calories,
      proteinGrams: total.proteinGrams + m.proteinGrams,
      carbsGrams: total.carbsGrams + m.carbsGrams,
      fatGrams: total.fatGrams + m.fatGrams,
    }),
    { calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 },
  );
}
