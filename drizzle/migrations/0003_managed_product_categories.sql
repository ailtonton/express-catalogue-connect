CREATE TABLE public.product_categories (
 id text PRIMARY KEY,
 name text NOT NULL,
 sort_order integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_categories TO authenticated;
GRANT ALL ON public.product_categories TO service_role;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads categories" ON public.product_categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert categories" ON public.product_categories FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update categories" ON public.product_categories FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete categories" ON public.product_categories FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.product_categories (id, name, sort_order)
SELECT DISTINCT CASE WHEN id = 'maxx-precision-cutter-30' THEN 'estiletes' WHEN id = 'maxx-magnet-grip-pair' THEN 'imas' WHEN lower(name) LIKE '%espátula%' THEN 'espatulas' ELSE category END,
CASE WHEN id = 'maxx-precision-cutter-30' THEN 'Estiletes' WHEN id = 'maxx-magnet-grip-pair' THEN 'Imãs' WHEN lower(name) LIKE '%espátula%' THEN 'Espátulas' ELSE category_label END,
CASE WHEN id = 'maxx-precision-cutter-30' THEN 4 WHEN id = 'maxx-magnet-grip-pair' THEN 6 WHEN lower(name) LIKE '%espátula%' THEN 3 ELSE 22 END
FROM public.products ON CONFLICT (id) DO NOTHING;
UPDATE public.products SET category = CASE WHEN id = 'maxx-precision-cutter-30' THEN 'estiletes' WHEN id = 'maxx-magnet-grip-pair' THEN 'imas' WHEN lower(name) LIKE '%espátula%' THEN 'espatulas' ELSE category END;
UPDATE public.products p SET category_label = c.name FROM public.product_categories c WHERE c.id = p.category;
ALTER TABLE public.products ADD CONSTRAINT products_category_fk FOREIGN KEY (category) REFERENCES public.product_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;
CREATE FUNCTION public.sync_product_category_label() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 SELECT name INTO NEW.category_label FROM public.product_categories WHERE id = NEW.category;
 RETURN NEW;
END; $$;
CREATE TRIGGER sync_product_category_label BEFORE INSERT OR UPDATE OF category ON public.products FOR EACH ROW EXECUTE FUNCTION public.sync_product_category_label();
CREATE FUNCTION public.sync_renamed_category() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 UPDATE public.products SET category_label = NEW.name WHERE category = NEW.id;
 RETURN NEW;
END; $$;
CREATE TRIGGER sync_renamed_category AFTER UPDATE OF name ON public.product_categories FOR EACH ROW EXECUTE FUNCTION public.sync_renamed_category();