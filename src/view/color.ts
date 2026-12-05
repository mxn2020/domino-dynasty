export function hexColor(value: string): number {
  return Number.parseInt(value.slice(1), 16);
}
