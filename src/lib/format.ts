export function formatQuantity(quantity: number, unit: string): string {
  return unit.trim() ? `${quantity} ${unit.trim()}` : `${quantity}`;
}
