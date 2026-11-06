CREATE TABLE public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  eyebrow text NOT NULL DEFAULT '',
  title text NOT NULL DEFAULT '',
  title_highlight text NOT NULL DEFAULT '',
  copy text NOT NULL DEFAULT '',
  label text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.hero_slides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hero_slides TO authenticated;
GRANT ALL ON public.hero_slides TO service_role;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read active hero slides" ON public.hero_slides FOR SELECT TO anon, authenticated USING (active = true OR public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins insert hero slides" ON public.hero_slides FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins update hero slides" ON public.hero_slides FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins delete hero slides" ON public.hero_slides FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
INSERT INTO public.hero_slides (image_url, eyebrow, title, title_highlight, copy, label, sort_order) VALUES
('/__l5e/assets-v1/7c8081f4-dc7c-495f-bafd-16ebb9906a07/hero-ppf.png', 'PERFORMANCE QUE VOCÊ SENTE NA MÃO', 'PRECISÃO QUE
TRANSFORMA.', 'RESULTADOS QUE
IMPRESSIONAM.', 'Ferramentas premium para quem exige mais. Mais controle, mais desempenho e um acabamento impecável em cada aplicação.', 'ENVELOPAMENTO AUTOMOTIVO', 0),
('/__l5e/assets-v1/75bbe9bd-293d-484c-b0ee-e4c100628a54/hero-comunicacao.jpg', 'CADA DETALHE FAZ A DIFERENÇA', 'SUA VISÃO.
NOSSA PRECISÃO.', 'UM RESULTADO
EXCEPCIONAL.', 'Da impressão à aplicação, ferramentas que acompanham o ritmo e a exigência da comunicação visual.', 'COMUNICAÇÃO VISUAL', 1),
('/__l5e/assets-v1/eb216ac6-80d5-4d37-9f09-f3dab55d502b/hero-vinil-amadeirado.png', 'NOVAS SUPERFÍCIES. NOVAS POSSIBILIDADES.', 'TRANSFORME
AMBIENTES.', 'ELEVE CADA
ACABAMENTO.', 'Controle e precisão para revestimentos arquitetônicos, móveis e os detalhes que tornam cada projeto único.', 'ARQUITETURA & DECORAÇÃO', 2);