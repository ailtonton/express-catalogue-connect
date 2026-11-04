import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { digitsOnly, isValidCnpj, isValidEmail, isValidPhone } from './leads';

const leadSchema = z
  .object({
    kind: z.enum(['contato', 'revendedor']),
    name: z.string().max(200),
    company: z.string().max(200),
    legalName: z.string().max(200),
    cnpj: z.string().max(20),
    email: z.string().max(254),
    phone: z.string().max(20),
    city: z.string().max(150),
    message: z.string().max(2500),
    website: z.string().max(200),
  })
  .superRefine((lead, ctx) => {
    const reseller = lead.kind === 'revendedor';
    const fail = (path: keyof typeof lead, message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    if (lead.name.trim().length < 2 || lead.name.trim().length > 120) fail('name', 'Nome inválido.');
    if (!lead.city.trim() || lead.city.trim().length > 120) fail('city', 'Cidade inválida.');
    if (lead.message.trim().length < 5 || lead.message.trim().length > 2000)
      fail('message', 'Mensagem inválida.');
    if (lead.company.trim().length > 160 || (reseller && lead.company.trim().length < 2))
      fail('company', 'Empresa inválida.');
    if (lead.legalName.trim().length > 160 || (reseller && lead.legalName.trim().length < 2))
      fail('legalName', 'Razão social inválida.');
    if (lead.cnpj ? !isValidCnpj(lead.cnpj) : reseller) fail('cnpj', 'CNPJ inválido.');
    if (lead.email ? !isValidEmail(lead.email) : reseller) fail('email', 'E-mail inválido.');
    if (lead.phone ? !isValidPhone(lead.phone) : reseller) fail('phone', 'Telefone inválido.');
  });

/**
 * Stores one enquiry from a signed-out visitor. The browser never writes to the
 * table directly (no anon policy), so a bot cannot post rows with the Data API.
 */
export const submitLead = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => leadSchema.parse(data))
  .handler(async ({ data }) => {
    if (data.website.trim()) return { ok: true }; // honeypot filled: a bot, dropped quietly
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from('commercial_leads').insert({
      kind: data.kind,
      name: data.name.trim(),
      company: data.company.trim(),
      legal_name: data.legalName.trim(),
      cnpj: digitsOnly(data.cnpj),
      email: data.email.trim().toLowerCase(),
      phone: digitsOnly(data.phone),
      city: data.city.trim(),
      message: data.message.trim(),
    });
    if (error) {
      console.error('Falha ao registrar contato:', error.message);
      throw new Error('Não foi possível registrar sua mensagem agora.');
    }
    return { ok: true };
  });
