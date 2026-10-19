import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { categoriesQuery, slugify } from '@/lib/catalog';

export function CategoryManager() {
  const { data: categories } = useQuery(categoriesQuery);
  const qc = useQueryClient();
  const [draft, setDraft] = useState<{ id: string | null; name: string; sortOrder: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft || !draft.name.trim()) return;
    setBusy(true); setError('');
    try {
      const row = { name: draft.name.trim(), sort_order: draft.sortOrder, updated_at: new Date().toISOString() };
      const result = draft.id
        ? await supabase.from('product_categories').update(row).eq('id', draft.id)
        : await supabase.from('product_categories').insert({ ...row, id: `${slugify(draft.name)}-${Date.now().toString(36)}` });
      if (result.error) { setError('Não foi possível salvar a categoria. Tente novamente.'); return; }
      await Promise.all(['categories', 'catalog', 'admin-catalog'].map(key => qc.invalidateQueries({ queryKey: [key] })));
      setDraft(null);
    } catch { setError('Não foi possível salvar a categoria. Tente novamente.'); }
    finally { setBusy(false); }
  }
  return <section className="mt-10">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className="font-display text-3xl uppercase">Categorias</h2>
      <Button variant="brand" onClick={() => { setError(''); setDraft({ id: null, name: '', sortOrder: categories.length }); }}><Plus /> Nova categoria</Button>
    </div>
    <div className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map(c => <div key={c.id} className="flex min-w-0 items-center justify-between gap-3 border-b border-border py-3">
        <span className="min-w-0 break-words text-sm">{c.name}</span>
        <Button variant="ghost" size="icon" aria-label={`Editar categoria ${c.name}`} onClick={() => { setError(''); setDraft(c); }}><Pencil /></Button>
      </div>)}
    </div>
    <Dialog open={!!draft} onOpenChange={open => { if (!open && !busy) setDraft(null); }}>
      <DialogContent>
        <DialogTitle>{draft?.id ? 'Editar categoria' : 'Nova categoria'}</DialogTitle>
        <DialogDescription>Categoria de produtos 5maxx.</DialogDescription>
        {draft && <form onSubmit={save} className="space-y-4">
          <div><Label htmlFor="category-name">Nome da categoria</Label><Input id="category-name" className="mt-2" required value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></div>
          <div><Label htmlFor="category-order">Ordem de exibição</Label><Input id="category-order" className="mt-2" type="number" step="1" required value={draft.sortOrder} onChange={e => setDraft({ ...draft, sortOrder: Number(e.target.value) })} /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="line" disabled={busy} onClick={() => setDraft(null)}>Cancelar</Button><Button type="submit" variant="brand" disabled={busy}>{busy ? 'Salvando...' : 'Salvar categoria'}</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
  </section>;
}