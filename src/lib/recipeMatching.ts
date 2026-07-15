import type { Ingredient, Recipe, RecipeMatch } from '../types/models';

export function normalizeIngredientName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/(\w)s$/g, '$1'); // naive plural stripping: "onions" -> "onion", "eggs" -> "egg"
}

/** Two ingredient names are considered a match if, once normalized, either contains the other. */
export function ingredientMatches(pantryName: string, recipeIngredientName: string): boolean {
  const a = normalizeIngredientName(pantryName);
  const b = normalizeIngredientName(recipeIngredientName);
  if (!a || !b) return false;
  return a === b || a.includes(b) || b.includes(a);
}

function isSatisfied(recipeIngredientName: string, pantry: Ingredient[]): boolean {
  return pantry.some((p) => ingredientMatches(p.name, recipeIngredientName));
}

/**
 * Matches recipes against a user's pantry, ranking recipes that are closest to
 * makeable-right-now first (fewest missing required ingredients, optional ones ignored).
 */
export function matchRecipes(recipes: Recipe[], pantry: Ingredient[]): RecipeMatch[] {
  const matches: RecipeMatch[] = recipes.map((recipe) => {
    const required = recipe.ingredients.filter((i) => !i.optional);
    const missing = required.filter((i) => !isSatisfied(i.ingredientName, pantry));
    const haveCount = required.length - missing.length;
    return { recipe, haveCount, missing };
  });

  return matches.sort((a, b) => {
    if (a.missing.length !== b.missing.length) return a.missing.length - b.missing.length;
    return b.haveCount - a.haveCount;
  });
}
