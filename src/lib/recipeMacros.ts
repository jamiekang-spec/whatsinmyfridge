import { getMacrosPer100g, scaleMacros, sumMacros } from './nutrition';
import type { MacroSummary, Recipe } from '../types/models';

/** Best-effort macro total for a recipe — ingredients that fail USDA lookup are skipped rather than failing the whole summary. */
export async function getRecipeMacros(recipe: Recipe): Promise<MacroSummary> {
  const perIngredient = await Promise.all(
    recipe.ingredients.map(async (ingredient) => {
      try {
        const per100g = await getMacrosPer100g(ingredient.ingredientName);
        if (!per100g) return null;
        return scaleMacros(per100g, ingredient.quantity, ingredient.unit);
      } catch {
        return null;
      }
    }),
  );

  return sumMacros(perIngredient.filter((m): m is MacroSummary => m !== null));
}
