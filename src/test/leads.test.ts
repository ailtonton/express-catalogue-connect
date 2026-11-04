import { describe, expect, it } from 'vitest';
import {
  isValidCnpj,
  isValidEmail,
  isValidPhone,
  leadMessage,
  maskCnpj,
  maskPhone,
  validateLead,
  type LeadInput,
} from '@/lib/leads';

const reseller: LeadInput = {
  kind: 'revendedor',
  name: 'Ailton Alves',
  company: '5maxx Tools',
  legalName: 'ALVES FERRAMENTAS LTDA',
  cnpj: '11.222.333/0001-81',
  email: 'ailton@5maxx.com.br',
  phone: '(11) 99830-3432',
  city: 'Barueri - SP',
  message: 'Gostaria de revender a linha premium.',
  website: '',
};

describe('CNPJ rule', () => {
  it('accepts a CNPJ with valid check digits', () => {
    expect(isValidCnpj('11.222.333/0001-81')).toBe(true);
  });
  it('rejects a CNPJ whose check digits are wrong', () => {
    expect(isValidCnpj('11.222.333/0001-80')).toBe(false);
  });
  it('rejects a CNPJ made of repeated digits', () => {
    expect(isValidCnpj('11.111.111/1111-11')).toBe(false);
  });
  it('shows the digits in the printed CNPJ layout', () => {
    expect(maskCnpj('11222333000181')).toBe('11.222.333/0001-81');
  });
});

describe('phone and e-mail rules', () => {
  it('masks a mobile with its area code', () => {
    expect(maskPhone('11998303432')).toBe('(11) 99830-3432');
  });
  it('masks a landline with its area code', () => {
    expect(maskPhone('1136067676')).toBe('(11) 3606-7676');
  });
  it('accepts the company landline and any other area code', () => {
    expect(isValidPhone('(11) 3606-7676')).toBe(true);
    expect(isValidPhone('(21) 98888-7777')).toBe(true);
  });
  it('rejects a number without area code', () => {
    expect(isValidPhone('36067676')).toBe(false);
  });
  it('rejects an e-mail without a domain', () => {
    expect(isValidEmail('ailton@')).toBe(false);
  });
});

describe('enquiry validation', () => {
  it('accepts a complete reseller proposal', () => {
    expect(validateLead(reseller)).toEqual({});
  });
  it('requires every company field before a reseller can send', () => {
    const errors = validateLead({ ...reseller, legalName: '', cnpj: '', email: '', phone: '' });
    expect(Object.keys(errors).sort()).toEqual(['cnpj', 'email', 'legalName', 'phone']);
  });
  it('asks only for the essentials on the plain contact form', () => {
    expect(
      validateLead({ ...reseller, kind: 'contato', company: '', legalName: '', cnpj: '', email: '', phone: '' }),
    ).toEqual({});
  });
  it('blocks a blank message on either form', () => {
    expect(validateLead({ ...reseller, message: '   ' }).message).toBeTruthy();
  });
});

describe('WhatsApp handoff text', () => {
  it('carries every company field so the message arrives already written', () => {
    const text = leadMessage(reseller);
    expect(text).toContain('Gostaria de ser revendedor 5maxx.');
    expect(text).toContain('Razão social: ALVES FERRAMENTAS LTDA');
    expect(text).toContain('CNPJ: 11.222.333/0001-81');
    expect(text).toContain('E-mail: ailton@5maxx.com.br');
    expect(text).toContain('Telefone: (11) 99830-3432');
    expect(text).toContain('Cidade/UF: Barueri - SP');
    expect(text).toContain('Mensagem: Gostaria de revender a linha premium.');
  });
});
