ALTER TABLE public.hero_slides
  ADD COLUMN IF NOT EXISTS cta_label text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS cta_href text NOT NULL DEFAULT '';

COMMENT ON COLUMN public.hero_slides.cta_label IS 'Texto do botão de chamada do slide; vazio usa os botões padrão da página inicial.';
COMMENT ON COLUMN public.hero_slides.cta_href IS 'Destino do botão: caminho interno (ex. /catalogos) ou URL completa https://.';