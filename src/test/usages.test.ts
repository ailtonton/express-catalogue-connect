import { describe, expect, it } from 'vitest';
import { usages, filterByUsage } from '@/data/usages';

describe('Usage filter', () => {
  const items = [{ n: 'a', usages: ['automotivo'] }, { n: 'b', usages: ['decorativo', 'comunicacao-visual'] }];
  it('has the three usage types', () => {
    expect(usages.map(u => u.name)).toEqual(['Decorativo', 'Automotivo', 'Comunicação Visual']);
  });
  it('filters by usage and shows all when empty', () => {
    expect(filterByUsage(items, 'comunicacao-visual').map(i => i.n)).toEqual(['b']);
    expect(filterByUsage(items, '')).toHaveLength(2);
  });
});
