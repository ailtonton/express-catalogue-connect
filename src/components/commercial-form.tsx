import { useState, type FormEvent, type ReactNode } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, CheckCircle2, Mail, MessageCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { phone, phoneHref, whatsapp } from '@/lib/site-meta';
import { submitLead } from '@/lib/leads.functions';
import {
  leadMessage,
  maskCnpj,
  maskPhone,
  validateLead,
  type LeadErrors,
  type LeadInput,
  type LeadKind,
} from '@/lib/leads';

const emptyLead = (kind: LeadKind): LeadInput => ({
  kind,
  name: '',
  company: '',
  legalName: '',
  cnpj: '',
  email: '',
  phone: '',
  city: '',
  message: '',
  website: '',
});

export function CommercialForm({ reseller = false }: { reseller?: boolean }) {
  const kind: LeadKind = reseller ? 'revendedor' : 'contato';
  const sendLead = useServerFn(submitLead);
  const [lead, setLead] = useState<LeadInput>(emptyLead(kind));
  const [errors, setErrors] = useState<LeadErrors>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  const [sent, setSent] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const set = (key: keyof LeadInput, value: string) => setLead((l) => ({ ...l, [key]: value }));
  const waUrl = `${whatsapp}?text=${encodeURIComponent(leadMessage(lead))}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateLead(lead);
    setErrors(found);
    setFailed('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await sendLead({ data: lead });
      setSent(true);
      setBlocked(!window.open(waUrl, '_blank', 'noopener,noreferrer'));
    } catch {
      setFailed('Não foi possível registrar agora. Tente novamente ou fale direto pelo WhatsApp.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="site-width section grid gap-12 md:grid-cols-2">
      <div>
        <h2 className="section-heading">{reseller ? 'UMA PARCERIA DE ALTA PERFORMANCE.' : 'VAMOS CONVERSAR?'}</h2>
        <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
          {reseller
            ? 'Leve a linha premium 5maxx para sua loja. Apresente sua empresa ao nosso comercial e conheça as condições de parceria.'
            : 'Dúvidas sobre ferramentas, aplicações ou pontos de venda? Nosso time comercial está pronto para conversar com você.'}
        </p>
        <a href={phoneHref} className="mt-8 flex items-center gap-3 text-sm">
          <Phone className="shrink-0 text-primary" /> {phone} <ArrowUpRight size={16} />
        </a>
        <a href={whatsapp} target="_blank" rel="noreferrer" className="mt-5 flex items-center gap-3 text-sm">
          <MessageCircle className="shrink-0 text-primary" /> (11) 99830-3432 <ArrowUpRight size={16} />
        </a>
        <a href="mailto:comercial@5maxx.com.br" className="mt-5 flex items-center gap-3 break-all text-sm">
          <Mail className="shrink-0 text-primary" /> comercial@5maxx.com.br
        </a>
      </div>

      {sent ? (
        <div className="rounded-sm border border-primary/40 bg-card p-6">
          <p className="flex items-center gap-3 font-display text-2xl uppercase text-primary">
            <CheckCircle2 size={26} /> Proposta registrada
          </p>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Abrimos o WhatsApp com a sua mensagem pronta — basta tocar em enviar. Seus dados também ficaram
            guardados para o nosso time comercial, então nada se perde se a conversa não continuar agora.
          </p>
          {blocked && (
            <p className="mt-4 text-sm text-muted-foreground">
              A janela do WhatsApp não abriu automaticamente. Use o botão abaixo.
            </p>
          )}
          <Button variant="brand" asChild className="mt-6 w-full justify-between">
            <a href={waUrl} target="_blank" rel="noreferrer">
              Abrir o WhatsApp <ArrowUpRight />
            </a>
          </Button>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={onSubmit} noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Seu nome *" error={errors.name} htmlFor="lead-name">
              <input
                id="lead-name"
                className="form-field"
                value={lead.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Como podemos chamar você?"
              />
            </Field>
            <Field label={`Empresa ${reseller ? '*' : ''}`} error={errors.company} htmlFor="lead-company">
              <input
                id="lead-company"
                className="form-field"
                value={lead.company}
                onChange={(e) => set('company', e.target.value)}
                placeholder="Nome fantasia"
              />
            </Field>
          </div>

          {reseller && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Razão social *" error={errors.legalName} htmlFor="lead-legal">
                <input
                  id="lead-legal"
                  className="form-field"
                  value={lead.legalName}
                  onChange={(e) => set('legalName', e.target.value)}
                  placeholder="Nome jurídico da empresa"
                />
              </Field>
              <Field label="CNPJ *" error={errors.cnpj} htmlFor="lead-cnpj">
                <input
                  id="lead-cnpj"
                  className="form-field"
                  inputMode="numeric"
                  autoComplete="off"
                  value={lead.cnpj}
                  onChange={(e) => set('cnpj', maskCnpj(e.target.value))}
                  placeholder="00.000.000/0000-00"
                />
              </Field>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={`E-mail ${reseller ? '*' : ''}`} error={errors.email} htmlFor="lead-email">
              <input
                id="lead-email"
                className="form-field"
                type="email"
                autoComplete="email"
                value={lead.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="voce@suaempresa.com.br"
              />
            </Field>
            <Field label={`Telefone ${reseller ? '*' : ''}`} error={errors.phone} htmlFor="lead-phone">
              <input
                id="lead-phone"
                className="form-field"
                inputMode="tel"
                autoComplete="tel"
                value={lead.phone}
                onChange={(e) => set('phone', maskPhone(e.target.value))}
                placeholder="(11) 99999-9999"
              />
            </Field>
          </div>

          <Field label="Cidade / UF *" error={errors.city} htmlFor="lead-city">
            <input
              id="lead-city"
              className="form-field"
              value={lead.city}
              onChange={(e) => set('city', e.target.value)}
              placeholder="Sua cidade e estado"
            />
          </Field>

          <Field label="Sua mensagem *" error={errors.message} htmlFor="lead-message">
            <textarea
              id="lead-message"
              className="form-field min-h-32"
              value={lead.message}
              onChange={(e) => set('message', e.target.value)}
              placeholder={reseller ? 'Conte um pouco sobre sua loja...' : 'Como podemos ajudar?'}
            />
          </Field>

          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={lead.website}
            onChange={(e) => set('website', e.target.value)}
            className="absolute h-0 w-0 -translate-x-full opacity-0"
          />

          {failed && (
            <p role="alert" className="text-sm text-destructive">
              {failed}
            </p>
          )}

          <Button variant="brand" type="submit" disabled={busy} className="h-12 w-full justify-between">
            {busy ? 'Enviando...' : reseller ? 'Enviar proposta no WhatsApp' : 'Continuar no WhatsApp'} <ArrowUpRight />
          </Button>
          <p className="text-[11px] leading-6 text-muted-foreground">
            Ao enviar, sua proposta fica registrada e o WhatsApp abre com a mensagem já escrita — basta tocar em
            enviar.
          </p>
        </form>
      )}
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error: string | undefined;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-2 text-[11px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
