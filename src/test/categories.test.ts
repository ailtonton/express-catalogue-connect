import { describe, expect, it } from 'vitest';
import { defaultCategories, filterProducts } from '@/data/categories';

describe('Product category filtering', () => {
  const products = [
    { category: 'espatulas', name: 'Espátula Gold', material: 'Teflon' },
    { category: 'estiletes', name: 'Estilete Precision', material: 'Aço' },
    { category: 'imas', name: 'Magneto Exfak', material: 'Magnético' },
  ];
  it('filters products by the selected category', () => {
    expect(filterProducts(products, 'espatulas', '').map(p => p.name)).toEqual(['Espátula Gold']);
  });
  it('combines search and category filtering', () => {
    expect(filterProducts(products, 'estiletes', 'aco').map(p => p.name)).toEqual(['Estilete Precision']);
    expect(filterProducts(products, 'imas', 'Gold')).toEqual([]);
  });
  it('shows all products when no category is selected', () => {
    expect(filterProducts(products, '', '')).toHaveLength(3);
  });
  it('contains all 22 categories from the supplied image', () => {
    expect(defaultCategories.map(c => c.id)).toEqual(['novidades','abracadeiras-nylon','bolsas-acessorios','espatulas','estiletes','feltros','imas','laminas','luvas','maquinas-equip','pincas','produtos-em-madeira','raspadores-de-vidros','reguas-de-aco','reguas-de-precisao','rodos-para-limpeza','rolos','sopradores-termicos','tapetes-anti-corte','tesouras','ferramentas','suprimentos']);
  });
});