import { supabase } from './supabaseClient';
import type { Ingredient } from '../types/models';

type IngredientRow = {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  unit: string;
  expires_on: string | null;
  added_at: string;
};

function fromRow(row: IngredientRow): Ingredient {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    quantity: row.quantity,
    unit: row.unit,
    expiresOn: row.expires_on,
    addedAt: row.added_at,
  };
}

export async function listIngredients(): Promise<Ingredient[]> {
  const { data, error } = await supabase
    .from('ingredients')
    .select('*')
    .order('added_at', { ascending: false });

  if (error) throw error;
  return (data as IngredientRow[]).map(fromRow);
}

export async function addIngredient(input: {
  name: string;
  quantity: number;
  unit: string;
  expiresOn: string | null;
}): Promise<Ingredient> {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('ingredients')
    .insert({
      user_id: userId,
      name: input.name,
      quantity: input.quantity,
      unit: input.unit,
      expires_on: input.expiresOn,
    })
    .select()
    .single();

  if (error) throw error;
  return fromRow(data as IngredientRow);
}

export async function deleteIngredient(id: string): Promise<void> {
  const { error } = await supabase.from('ingredients').delete().eq('id', id);
  if (error) throw error;
}
