import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, LogOut, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ProductArt } from '@/components/product-art';
import { CategoryManager } from '@/components/category-manager';
import { usages } from '@/data/usages';
import { GalleryManager } from '@/components/gallery-manager';
import { HeroManager } from '@/components/hero-manager';
import { PdfCatalogManager } from '@/components/pdf-catalog-manager';
import { LeadManager } from '@/components/lead-manager';
import { supabase } from '@/integrations/supabase/client';
import { categoriesQuery, IMAGE_BUCKET, catalogQuery, fetchCatalog, slugify, type CatalogProduct } from '@/lib/catalog';
import { siteMeta } from '@/lib/site-meta';

export const Route = createFileRoute('/_authenticated/admin')({
  head: () => siteMeta('Painel de produtos', 'Cadastro e edição do catálogo de produtos 5maxx.', '/admin'),
  component: AdminPage,
});

const roleQuery = (userId: string) => ({
  queryKey: ['is-admin', userId],
  queryFn: async () => {
    const { data } = await supabase.rpc('has_role', { _user_id: userId, _role: 'admin' });
    return !!data;
  },
});

type Draft = {
  id: string | null; name: string; category: string; tagline: string; hardness: string; material: string;
  bufferType: string; surfaces: string; description: string; features: string; sortOrder: number; active: boolean;
  imagePath: string | null; imageUrl: string | null; file: File | null; youtubeUrl: string; usages: string[];
};

const empty: Draft = { id: null, name: '', category: '', tagline: '', hardness: '', material: '', bufferType: '', surfaces: '', description: '', features: '', sortOrder: 0, active: true, imagePath: null, imageUrl: null, file: null, youtubeUrl: '', usages: [] };

function toDraft(p: CatalogProduct): Draft {
  return { id: p.id, name: p.name, category: p.category, tagline: p.tagline, hardness: p.hardness, material: p.material, bufferType: p.bufferType, surfaces: p.surfaces.join('\n'), description: p.description, features: p.features.join('\n'), sortOrder: p.sortOrder, active: p.active, imagePath: p.imagePath, imageUrl: p.imageUrl, file: null, youtubeUrl: p.youtubeUrl, usages: p.usages };
}

function AdminPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: isAdmin, isLoading } = useQuery(roleQuery(user.id));
  const { data: categories } = useQuery(categoriesQuery);
  const [view, setView] = useState<'products' | 'categories' | 'catalogs' | 'gallery' | 'leads' | 'hero'>('products');
  const { data: products = [] } = useQuery({ queryKey: ['admin-catalog'], queryFn: fetchCatalog, enabled: !!isAdmin });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => { qc.invalidateQueries({ queryKey: ['admin-catalog'] }); qc.invalidateQueries({ queryKey: catalogQuery.queryKey }); };

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: '/auth', replace: true });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (!categories.some(c => c.id === draft.category)) { setError('Selecione uma categoria cadastrada.'); return; }
    setBusy(true); setError(null);
    const id = draft.id ?? `${slugify(draft.name)}-${Date.now().toString(36)}`;
    let imagePath = draft.imagePath;
    if (draft.file) {
      const ext = draft.file.name.split('.').pop() || 'jpg';
      const path = `${id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(IMAGE_BUCKET).upload(path, draft.file, { upsert: true, contentType: draft.file.type });
      if (upErr) { setBusy(false); return setError('Não foi possível enviar a foto.'); }
      if (imagePath) await supabase.storage.from(IMAGE_BUCKET).remove([imagePath]);
      imagePath = path;
    }
    const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
    const row = {
      id, name: draft.name.trim(), category: draft.category,
      category_label: categories.find((c) => c.id === draft.category)?.name ?? '',
      tagline: draft.tagline, hardness: draft.hardness, material: draft.material, buffer_type: draft.bufferType,
      surfaces: lines(draft.surfaces), description: draft.description, features: lines(draft.features),
      sort_order: draft.sortOrder, active: draft.active, image_url: imagePath, youtube_url: draft.youtubeUrl.trim(), usages: draft.usages, updated_at: new Date().toISOString(),
    };
    const { error: dbErr } = draft.id
      ? await supabase.from('products').update(row).eq('id', draft.id)
      : await supabase.from('products').insert(row);
    setBusy(false);
    if (dbErr) return setError('Não foi possível salvar o produto.');
    setDraft(null); refresh();
  }

  async function remove(p: CatalogProduct) {
    if (!confirm(`Excluir "${p.name}"? Esta ação não pode ser desfeita.`)) return;
    const { error: dbErr } = await supabase.from('products').delete().eq('id', p.id);
    if (dbErr) return alert('Não foi possível excluir.');
    if (p.imagePath) await supabase.storage.from(IMAGE_BUCKET).remove([p.imagePath]);
    refresh();
  }

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  return (
    <main className="site-width page-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow text-primary">PAINEL DE CONTROLE</p><h1 className="mt-4 text-4xl">Produtos do catálogo</h1><p className="mt-2 text-xs text-muted-foreground">{user.email}</p></div>
        <div className="flex gap-2">
          {isAdmin && view === 'products' && <Button variant="brand" onClick={() => { setError(null); setDraft({ ...empty, category: categories[0]?.id ?? '', sortOrder: products.length }); }}><Plus /> Novo produto</Button>}
          <Button variant="line" onClick={signOut}><LogOut /> Sair</Button>
        </div>
      </div>

      {isAdmin && <div className="mt-8 flex gap-2 border-b border-border pb-4" role="tablist" aria-label="Cadastro">
        <Button role="tab" aria-selected={view === 'products'} variant={view === 'products' ? 'brand' : 'line'} onClick={() => setView('products')}>Produtos</Button>
        <Button role="tab" aria-selected={view === 'categories'} variant={view === 'categories' ? 'brand' : 'line'} onClick={() => setView('categories')}>Categorias</Button>
        <Button role="tab" aria-selected={view === 'catalogs'} variant={view === 'catalogs' ? 'brand' : 'line'} onClick={() => setView('catalogs')}>Catálogos</Button>
        <Button role="tab" aria-selected={view === 'hero'} variant={view === 'hero' ? 'brand' : 'line'} onClick={() => setView('hero')}>Carrossel</Button>
        <Button role="tab" aria-selected={view === 'gallery'} variant={view === 'gallery' ? 'brand' : 'line'} onClick={() => setView('gallery')}>Galeria</Button>
        <Button role="tab" aria-selected={view === 'leads'} variant={view === 'leads' ? 'brand' : 'line'} onClick={() => setView('leads')}>Mensagens</Button>
      </div>}

      {isLoading ? <p className="mt-10 text-sm text-muted-foreground">Carregando...</p> : !isAdmin ? (
        <p className="mt-10 max-w-md text-sm leading-7 text-muted-foreground">Sua conta não tem permissão de administrador. Peça a um administrador da 5maxx para liberar seu acesso.</p>
      ) : view === 'categories' ? <CategoryManager /> : view === 'catalogs' ? <PdfCatalogManager /> : view === 'gallery' ? <GalleryManager /> : view === 'hero' ? <HeroManager /> : view === 'leads' ? <LeadManager /> : (
        <div className="mt-10 divide-y divide-border rounded-sm border border-border">
          {products.map((p, i) => (
            <div key={p.id} className="flex items-center gap-4 p-4">
              <div className="product-image h-16 w-20 shrink-0 p-1">{p.imageUrl ? <img src={p.imageUrl} alt="" /> : <ProductArt kind={i % 6} />}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{p.name}</p>
                <p className="text-[11px] text-muted-foreground">{p.categoryLabel}{!p.active && ' · Oculto no site'}</p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`Editar ${p.name}`} onClick={() => { setError(null); setDraft(toDraft(p)); }}><Pencil /></Button>
              <Button variant="ghost" size="icon" aria-label={`Excluir ${p.name}`} onClick={() => remove(p)}><Trash2 /></Button>
            </div>
          ))}
          {products.length === 0 && <p className="p-6 text-sm text-muted-foreground">Nenhum produto cadastrado.</p>}
        </div>
      )}

      <Dialog open={!!draft} onOpenChange={(o) => { if (!o) setDraft(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogTitle>{draft?.id ? 'Editar produto' : 'Novo produto'}</DialogTitle>
          <DialogDescription>Uma informação por linha nos campos de aplicações e características.</DialogDescription>
          {draft && (
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome" className="sm:col-span-2"><Input required value={draft.name} onChange={(e) => set('name', e.target.value)} /></Field>
              <Field label="Categoria">
                <select aria-label="Categoria do produto" required value={draft.category} onChange={(e) => set('category', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="" disabled>Selecione uma categoria</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Ordem de exibição"><Input type="number" value={draft.sortOrder} onChange={(e) => set('sortOrder', Number(e.target.value))} /></Field>
              <Field label="Chamada curta" className="sm:col-span-2"><Input value={draft.tagline} onChange={(e) => set('tagline', e.target.value)} /></Field>
              <Field label="Dureza"><Input value={draft.hardness} onChange={(e) => set('hardness', e.target.value)} /></Field>
              <Field label="Material"><Input value={draft.material} onChange={(e) => set('material', e.target.value)} /></Field>
              <Field label="Acabamento" className="sm:col-span-2"><Input value={draft.bufferType} onChange={(e) => set('bufferType', e.target.value)} /></Field>
              <Field label="Descrição" className="sm:col-span-2"><Textarea rows={3} value={draft.description} onChange={(e) => set('description', e.target.value)} /></Field>
              <Field label="Aplicações"><Textarea rows={4} value={draft.surfaces} onChange={(e) => set('surfaces', e.target.value)} /></Field>
              <Field label="Características"><Textarea rows={4} value={draft.features} onChange={(e) => set('features', e.target.value)} /></Field>
              <Field label="Tipo de utilização (selo na foto)" className="sm:col-span-2">
                <div className="flex flex-wrap gap-4">{usages.map(u => <label key={u.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.usages.includes(u.id)} onChange={(e) => set('usages', e.target.checked ? [...draft.usages, u.id] : draft.usages.filter(x => x !== u.id))} />{u.name}</label>)}</div>
              </Field>
              <Field label="Vídeo do YouTube (link)" className="sm:col-span-2"><Input type="url" placeholder="https://www.youtube.com/watch?v=..." value={draft.youtubeUrl} onChange={(e) => set('youtubeUrl', e.target.value)} /></Field>
              <Field label="Foto do produto" className="sm:col-span-2">
                <div className="flex items-center gap-4">
                  <div className="product-image h-20 w-24 shrink-0 p-1">
                    {draft.file ? <img src={URL.createObjectURL(draft.file)} alt="" /> : draft.imageUrl ? <img src={draft.imageUrl} alt="" /> : <ImageIcon className="text-muted-foreground" />}
                  </div>
                  <Input type="file" accept="image/*" onChange={(e) => set('file', e.target.files?.[0] ?? null)} />
                </div>
              </Field>
              <label className="flex items-center gap-3 text-sm sm:col-span-2"><Switch checked={draft.active} onCheckedChange={(v) => set('active', v)} /> Exibir no site</label>
              {error && <p className="text-sm text-destructive sm:col-span-2">{error}</p>}
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button type="button" variant="line" onClick={() => setDraft(null)}>Cancelar</Button>
                <Button type="submit" variant="brand" disabled={busy}>{busy ? 'Salvando...' : 'Salvar'}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return <div className={className}><Label className="mb-2 block text-xs">{label}</Label>{children}</div>;
}
