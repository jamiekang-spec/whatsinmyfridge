import { supabase } from './supabaseClient';
import type { WasteLogEntry } from '../types/models';

type WasteLogRow = {
  id: string;
  user_id: string;
  ingredient_name: string;
  quantity: number;
  unit: string;
  estimated_cost: number | null;
  logged_at: string;
};

function fromRow(row: WasteLogRow): WasteLogEntry {
  return {
    id: row.id,
    userId: row.user_id,
    ingredientName: row.ingredient_name,
    quantity: row.quantity,
    unit: row.unit,
    estimatedCost: row.estimated_cost,
    loggedAt: row.logged_at,
  };
}

export async function listWasteLogs(): Promise<WasteLogEntry[]> {
  const { data, error } = await supabase
    .from('waste_logs')
    .select('*')
    .order('logged_at', { ascending: false });

  if (error) throw error;
  return (data as WasteLogRow[]).map(fromRow);
}

export async function addWasteLog(input: {
  ingredientName: string;
  quantity: number;
  unit: string;
  estimatedCost: number | null;
}): Promise<WasteLogEntry> {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('waste_logs')
    .insert({
      user_id: userId,
      ingredient_name: input.ingredientName,
      quantity: input.quantity,
      unit: input.unit,
      estimated_cost: input.estimatedCost,
    })
    .select()
    .single();

  if (error) throw error;
  return fromRow(data as WasteLogRow);
}
