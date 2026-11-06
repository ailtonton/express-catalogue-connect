import { describe, expect, it } from 'vitest';
import { addressFull, phone, phoneHref, ramais } from '@/lib/site-meta';

describe('5maxx contact details', () => {
  it('lists the sector ramals exactly as supplied by the company', () => {
    expect(ramais).toEqual([
      { ramal: '4', setor: 'Vendas' },
      { ramal: '5', setor: 'Financeiro' },
      { ramal: '6', setor: 'Compras' },
    ]);
  });
  it('keeps the landline as the number the ramals are called through', () => {
    expect(phone).toBe('(11) 3606-7676');
    expect(phoneHref).toBe('tel:+551136067676');
  });
  it('uses the supplied Barueri address for the contact map', () => {
    expect(addressFull).toBe('R. Saracura, 203 - Jardim California, Barueri - SP, 06409-140');
  });
});
