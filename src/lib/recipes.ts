import { supabase } from './supabaseClient';
import type { Cuisine, Recipe, RecipeIngredient } from '../types/models';

type CuisineRow = {
  id: string;
  name: string;
  summary: string;
  staples: string[];
  techniques: string[];
  hero_image_url: string | null;
};

type RecipeIngredientRow = {
  ingredient_name: string;
  quantity: number;
  unit: string;
  optional: boolean;
};

type RecipeRow = {
  id: string;
  name: string;
  cuisine_id: string | null;
  instructions: string[];
  source_attribution: string | null;
  recipe_ingredients: RecipeIngredientRow[];
};

function fromCuisineRow(row: CuisineRow): Cuisine {
  return {
    id: row.id,
    name: row.name,
    summary: row.summary,
    staples: row.staples,
    techniques: row.techniques,
    heroImageUrl: row.hero_image_url ?? undefined,
  };
}

function fromRecipeRow(row: RecipeRow): Recipe {
  const ingredients: RecipeIngredient[] = row.recipe_ingredients.map((ri) => ({
    ingredientName: ri.ingredient_name,
    quantity: ri.quantity,
    unit: ri.unit,
    optional: ri.optional,
  }));

  return {
    id: row.id,
    name: row.name,
    cuisineId: row.cuisine_id ?? '',
    instructions: row.instructions,
    ingredients,
    sourceAttribution: row.source_attribution ?? undefined,
  };
}

export async function listCuisines(): Promise<Cuisine[]> {
  const { data, error } = await supabase.from('cuisines').select('*').order('name');
  if (error) throw error;
  return (data as CuisineRow[]).map(fromCuisineRow);
}

export async function listRecipes(): Promise<Recipe[]> {
  const { data, error } = await supabase.from('recipes').select('*, recipe_ingredients(*)').order('name');
  if (error) throw error;
  return (data as RecipeRow[]).map(fromRecipeRow);
}

export async function listRecipesByCuisine(cuisineId: string): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from('recipes')
    .select('*, recipe_ingredients(*)')
    .eq('cuisine_id', cuisineId)
    .order('name');
  if (error) throw error;
  return (data as RecipeRow[]).map(fromRecipeRow);
}

export async function getRecipeById(id: string): Promise<Recipe> {
  const { data, error } = await supabase
    .from('recipes')
    .select('*, recipe_ingredients(*)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return fromRecipeRow(data as RecipeRow);
}

export async function getCuisineById(id: string): Promise<Cuisine> {
  const { data, error } = await supabase.from('cuisines').select('*').eq('id', id).single();
  if (error) throw error;
  return fromCuisineRow(data as CuisineRow);
}
