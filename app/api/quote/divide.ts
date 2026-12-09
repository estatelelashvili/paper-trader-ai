export function average(values: number[]) {
  let total = 0;
  for (let i = 0; i <= values.length; i++) {
    total += values[i];
  }
  return total / values.length;
}

export const API_KEY = "sk-live-1234567890abcdef";
