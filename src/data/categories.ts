export type CatalogCategory = { id: string; name: string; sortOrder: number };
export const defaultCategories: CatalogCategory[] = [
 ['novidades','Novidades'], ['abracadeiras-nylon','Abraçadeiras Nylon'], ['bolsas-acessorios','Bolsas & Acessórios'], ['espatulas','Espátulas'], ['estiletes','Estiletes'], ['feltros','Feltros'], ['imas','Imãs'], ['laminas','Lâminas'], ['luvas','Luvas'], ['maquinas-equip','Máquinas & Equip'], ['pincas','Pinças'], ['produtos-em-madeira','Produtos em Madeira'], ['raspadores-de-vidros','Raspadores de Vidros'], ['reguas-de-aco','Réguas de Aço'], ['reguas-de-precisao','Réguas de Precisão'], ['rodos-para-limpeza','Rodos para Limpeza'], ['rolos','Rolos'], ['sopradores-termicos','Sopradores Térmicos'], ['tapetes-anti-corte','Tapetes Anti Corte'], ['tesouras','Tesouras'], ['ferramentas','Ferramentas'], ['suprimentos','Suprimentos'],
].map(([id, name], sortOrder) => ({ id: id ?? '', name: name ?? '', sortOrder }));
export function defaultProductCategory(id: string) {
 if (id === 'maxx-precision-cutter-30') return 'estiletes';
 if (id === 'maxx-magnet-grip-pair') return 'imas';
 return 'espatulas';
}
export function filterProducts<T extends { category: string; name: string; material: string }>(products: T[], category: string, query: string) {
 const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
 return products.filter(p => (!category || p.category === category) && normalize(`${p.name} ${p.material}`).includes(normalize(query.trim())));
}
