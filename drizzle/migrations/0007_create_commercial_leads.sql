CREATE TABLE public.commercial_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL DEFAULT 'contato' CHECK (kind IN ('contato','revendedor')),
  name text NOT NULL,
  company text NOT NULL DEFAULT '',
  legal_name text NOT NULL DEFAULT '',
  cnpj text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.commercial_leads TO authenticated;
GRANT ALL ON public.commercial_leads TO service_role;

ALTER TABLE public.commercial_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read leads" ON public.commercial_leads
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));