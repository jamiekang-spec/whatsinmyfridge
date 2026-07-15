export type Ingredient = {
  id: string;
  userId: string;
  name: string;
  quantity: number;
  unit: string;
  expiresOn: string | null;
  addedAt: string;
};

export type Cuisine = {
  id: string;
  name: string;
  summary: string;
  staples: string[];
  techniques: string[];
  heroImageUrl?: string;
};

export type Recipe = {
  id: string;
  name: string;
  cuisineId: string;
  instructions: string[];
  ingredients: RecipeIngredient[];
  sourceAttribution?: string;
};

export type RecipeIngredient = {
  ingredientName: string;
  quantity: number;
  unit: string;
  optional?: boolean;
};

export type RecipeMatch = {
  recipe: Recipe;
  haveCount: number;
  missing: RecipeIngredient[];
};

export type MacroSummary = {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
};

export type WasteLogEntry = {
  id: string;
  userId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  estimatedCost: number | null;
  loggedAt: string;
};
