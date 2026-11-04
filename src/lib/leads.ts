// Browser-safe rules for the commercial forms (Contato and Revendedores).
// No Supabase import here: the same validators are reused by the server
// function and can be unit-tested without a database.

export type LeadKind = 'contato' | 'revendedor';

export type LeadInput = {
  kind: LeadKind;
  name: string;
  company: string;
  legalName: string;
  cnpj: string;
  email: string;
  phone: string;
  city: string;
  message: string;
  /** Honeypot: real visitors never fill it, bots do. */
  website: string;
};

export const digitsOnly = (value: string) => value.replace(/\D/g, '');

/** CNPJ check digits (Mod 11), the same rule the Receita Federal applies. */
export function isValidCnpj(value: string): boolean {
  const c = digitsOnly(value);
  if (c.length !== 14 || /^(\d)\1{13}$/.test(c)) return false;
  const digit = (base: string, weights: number[]) => {
    const sum = base.split('').reduce((acc, d, i) => acc + Number(d) * (weights[i] ?? 0), 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  return (
    digit(c.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(c.charAt(12)) &&
    digit(c.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(c.charAt(13))
  );
}

export function isValidEmail(value: string): boolean {
  const v = value.trim();
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/** Brazilian mobile or landline with area code: 10 or 11 digits. */
export function isValidPhone(value: string): boolean {
  const d = digitsOnly(value).replace(/^0/, '');
  if (d.length < 10 || d.length > 11) return false;
  if (!/^[1-9]\d$/.test(d.slice(0, 2))) return false; // area code 11..99
  return d.length === 11 ? /^9\d{8}$/.test(d.slice(2)) : /^\d{8}$/.test(d.slice(2));
}

export function maskCnpj(value: string): string {
  return digitsOnly(value)
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

export function maskPhone(value: string): string {
  const d = digitsOnly(value).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export type LeadErrors = Partial<Record<keyof LeadInput, string>>;

export function validateLead(lead: LeadInput): LeadErrors {
  const errors: LeadErrors = {};
  const reseller = lead.kind === 'revendedor';
  const name = lead.name.trim();
  const city = lead.city.trim();
  const message = lead.message.trim();
  const company = lead.company.trim();
  const legalName = lead.legalName.trim();

  if (name.length < 2) errors.name = 'Informe seu nome.';
  else if (name.length > 120) errors.name = 'Nome muito longo (máximo 120 caracteres).';

  if (!city) errors.city = 'Informe sua cidade e estado.';
  else if (city.length > 120) errors.city = 'Cidade muito longa (máximo 120 caracteres).';

  if (message.length < 5) errors.message = 'Escreva sua mensagem.';
  else if (message.length > 2000) errors.message = 'Mensagem muito longa (máximo 2000 caracteres).';

  if (company.length > 160) errors.company = 'Nome muito longo (máximo 160 caracteres).';
  if (reseller && company.length < 2) errors.company = 'Informe o nome da empresa.';

  if (legalName.length > 160) errors.legalName = 'Nome muito longo (máximo 160 caracteres).';
  if (reseller && legalName.length < 2) errors.legalName = 'Informe a razão social.';

  if (lead.cnpj) {
    if (!isValidCnpj(lead.cnpj)) errors.cnpj = 'CNPJ inválido. Confira os dígitos.';
  } else if (reseller) {
    errors.cnpj = 'Informe o CNPJ da empresa.';
  }

  if (lead.email) {
    if (!isValidEmail(lead.email)) errors.email = 'E-mail inválido.';
  } else if (reseller) {
    errors.email = 'Informe um e-mail para contato.';
  }

  if (lead.phone) {
    if (!isValidPhone(lead.phone)) errors.phone = 'Telefone inválido. Use DDD + número.';
  } else if (reseller) {
    errors.phone = 'Informe um telefone para contato.';
  }

  return errors;
}

/** The exact text handed to WhatsApp, so the message arrives written. */
export function leadMessage(lead: LeadInput): string {
  const lines = [
    lead.kind === 'revendedor'
      ? 'Olá! Gostaria de ser revendedor 5maxx.'
      : 'Olá! Gostaria de falar com a 5maxx.',
    `Nome: ${lead.name.trim()}`,
  ];
  if (lead.company.trim()) lines.push(`Empresa: ${lead.company.trim()}`);
  if (lead.legalName.trim()) lines.push(`Razão social: ${lead.legalName.trim()}`);
  if (lead.cnpj) lines.push(`CNPJ: ${maskCnpj(lead.cnpj)}`);
  if (lead.email.trim()) lines.push(`E-mail: ${lead.email.trim()}`);
  if (lead.phone) lines.push(`Telefone: ${maskPhone(lead.phone)}`);
  if (lead.city.trim()) lines.push(`Cidade/UF: ${lead.city.trim()}`);
  lines.push(`Mensagem: ${lead.message.trim()}`);
  return lines.join('\n');
}
