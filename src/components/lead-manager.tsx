import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryOptions } from '@tanstack/react-query';
import { ArrowUpRight, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { maskCnpj, maskPhone } from '@/lib/leads';

export type Lead = {
  id: string;
  kind: 'contato' | 'revendedor';
  name: string;
  company: string;
  legalName: string;
  cnpj: string;
  email: string;
  phone: string;
  city: string;
  message: string;
  createdAt: string;
};

export const leadsQuery = queryOptions({
  queryKey: ['commercial-leads'],
  queryFn: async (): Promise<Lead[]> => {
    const { data, error } = await supabase
      .from('commercial_leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) throw error;
    return (data ?? []).map((r) => ({
      id: r.id,
      kind: r.kind === 'revendedor' ? 'revendedor' : 'contato',
      name: r.name,
      company: r.company,
      legalName: r.legal_name,
      cnpj: r.cnpj,
      email: r.email,
      phone: r.phone,
      city: r.city,
      message: r.message,
      createdAt: r.created_at,
    }));
  },
});

const filterTabs = [
  { id: 'todos', label: 'Todos' },
  { id: 'revendedor', label: 'Revendedores' },
  { id: 'contato', label: 'Contatos' },
] as const;

type FilterId = (typeof filterTabs)[number]['id'];

export function LeadManager() {
  const { data: leads = [], isLoading } = useQuery(leadsQuery);
  const [filter, setFilter] = useState<FilterId>('todos');

  const shown = useMemo(
    () => (filter === 'todos' ? leads : leads.filter((l) => l.kind === filter)),
    [leads, filter],
  );

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl uppercase">Mensagens recebidas</h2>
          <p className="mt-2 text-xs text-muted-foreground">
            Propostas de revenda e contatos comerciais enviados pelo site, mais recentes primeiro.
          </p>
        </div>
        <div className="flex gap-2" role="tablist" aria-label="Filtrar mensagens">
          {filterTabs.map((t) => (
            <Button
              key={t.id}
              role="tab"
              aria-selected={filter === t.id}
              variant={filter === t.id ? 'brand' : 'line'}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-6 divide-y divide-border rounded-sm border border-border">
        {isLoading && <p className="p-6 text-sm text-muted-foreground">Carregando...</p>}
        {!isLoading && shown.length === 0 && (
          <p className="flex items-center gap-3 p-6 text-sm text-muted-foreground">
            <Inbox size={18} /> Nenhuma mensagem por aqui ainda.
          </p>
        )}
        {shown.map((l) => (
          <article key={l.id} className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-bold">{l.name}</p>
                <span
                  className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                    l.kind === 'revendedor' ? 'bg-primary text-primary-foreground' : 'border border-border'
                  }`}
                >
                  {l.kind === 'revendedor' ? 'Revendedor' : 'Contato'}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {new Date(l.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>
              <dl className="mt-3 grid gap-x-8 gap-y-1 text-xs sm:grid-cols-2">
                {l.company && <Detail label="Empresa" value={l.company} />}
                {l.legalName && <Detail label="Razão social" value={l.legalName} />}
                {l.cnpj && <Detail label="CNPJ" value={maskCnpj(l.cnpj)} />}
                {l.city && <Detail label="Cidade/UF" value={l.city} />}
                {l.email && (
                  <Detail
                    label="E-mail"
                    value={
                      <a href={`mailto:${l.email}`} className="break-all hover:text-foreground">
                        {l.email}
                      </a>
                    }
                  />
                )}
                {l.phone && (
                  <Detail
                    label="Telefone"
                    value={
                      <a
                        href={`tel:+55${l.phone.replace(/^0/, '')}`}
                        className="hover:text-foreground"
                      >
                        {maskPhone(l.phone)}
                      </a>
                    }
                  />
                )}
              </dl>
              {l.message && <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{l.message}</p>}
            </div>
            <div className="md:text-right">
              <Button variant="line" asChild size="sm">
                <a
                  href={`https://wa.me/55${l.phone.replace(/^0/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Responder ${l.name} no WhatsApp`}
                >
                  Responder <ArrowUpRight />
                </a>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="text-muted-foreground">{label}:</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}
