export const usages = [
  { id: 'decorativo', name: 'Decorativo' },
  { id: 'automotivo', name: 'Automotivo' },
  { id: 'comunicacao-visual', name: 'Comunicação Visual' },
] as const;
export type UsageId = typeof usages[number]['id'];
export function filterByUsage<T extends { usages: string[] }>(products: T[], usage: string) {
  return usage ? products.filter(p => p.usages.includes(usage)) : products;
}
