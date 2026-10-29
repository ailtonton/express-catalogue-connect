import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { IMAGE_BUCKET } from '@/lib/catalog';
import { pdfCatalogsQuery } from '@/lib/catalogs';

type Draft = { id: string | null; title: string; pdfUrl: string; sortOrder: number; imagePath: string | null; file: File | null };

export function PdfCatalogManager() {
  const { data: items = [] } = useQuery(pdfCatalogsQuery);
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = () => qc.invalidateQueries({ queryKey: pdfCatalogsQuery.queryKey });

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true); setError('');
    try {
      let imagePath = draft.imagePath;
      if (draft.file) {
        if (draft.file.size > 5 * 1024 * 1024) { setError('A imagem deve ter até 5MB.'); return; }
        const ext = draft.file.name.split('.').pop() || 'jpg';
        const path = `catalogos/${Date.now().toString(36)}.${ext}`;
        const up = await supabase.storage.from(IMAGE_BUCKET).upload(path, draft.file, { contentType: draft.file.type });
        if (up.error) { setError('Não foi possível enviar a imagem.'); return; }
        imagePath = path;
      }
      const row = { title: draft.title.trim(), pdf_url: draft.pdfUrl.trim(), sort_order: draft.sortOrder, image_url: imagePath, updated_at: new Date().toISOString() };
      const res = draft.id ? await supabase.from('catalogs').update(row).eq('id', draft.id) : await supabase.from('catalogs').insert(row);
      if (res.error) { setError('Não foi possível salvar o catálogo.'); return; }
      await refresh(); setDraft(null);
    } finally { setBusy(false); }
  }

  async function remove(id: string, title: string) {
    if (!confirm(`Excluir o catálogo "${title}"?`)) return;
    await supabase.from('catalogs').delete().eq('id', id);
    refresh();
  }

  return <section className="mt-10">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className="font-display text-3xl uppercase">Catálogos em PDF</h2>
      <Button variant="brand" onClick={() => { setError(''); setDraft({ id: null, title: '', pdfUrl: '', sortOrder: items.length, imagePath: null, file: null }); }}><Plus /> Novo catálogo</Button>
    </div>
    <div className="mt-6 divide-y divide-border rounded-sm border border-border">
      {items.length === 0 && <p className="p-4 text-sm text-muted-foreground">Nenhum catálogo cadastrado.</p>}
      {items.map(c => <div key={c.id} className="flex items-center gap-4 p-4">
        <div className="h-[82px] w-[50px] shrink-0 overflow-hidden rounded-sm border border-border bg-card">{c.imageUrl ? <img src={c.imageUrl} alt="" className="h-full w-full object-cover" /> : <FileText className="m-auto mt-6 size-6 text-muted-foreground" />}</div>
        <div className="min-w-0 flex-1"><p className="font-semibold">{c.title}</p><p className="truncate text-xs text-muted-foreground">{c.pdfUrl}</p></div>
        <Button variant="ghost" size="icon" aria-label={`Editar ${c.title}`} onClick={() => { setError(''); setDraft({ id: c.id, title: c.title, pdfUrl: c.pdfUrl, sortOrder: c.sortOrder, imagePath: c.imagePath, file: null }); }}><Pencil /></Button>
        <Button variant="ghost" size="icon" aria-label={`Excluir ${c.title}`} onClick={() => remove(c.id, c.title)}><Trash2 /></Button>
      </div>)}
    </div>
    <Dialog open={!!draft} onOpenChange={o => { if (!o && !busy) setDraft(null); }}>
      <DialogContent>
        <DialogTitle>{draft?.id ? 'Editar catálogo' : 'Novo catálogo'}</DialogTitle>
        <DialogDescription>Miniatura recomendada: 306 x 500 px.</DialogDescription>
        {draft && <form onSubmit={save} className="space-y-4">
          <div><Label htmlFor="cat-title">Título</Label><Input id="cat-title" className="mt-2" required value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></div>
          <div><Label htmlFor="cat-pdf">Link do PDF</Label><Input id="cat-pdf" className="mt-2" type="url" required placeholder="https://..." value={draft.pdfUrl} onChange={e => setDraft({ ...draft, pdfUrl: e.target.value })} /></div>
          <div><Label htmlFor="cat-img">Imagem da capa {draft.imagePath && '(deixe vazio para manter a atual)'}</Label><Input id="cat-img" className="mt-2" type="file" accept="image/*" required={!draft.imagePath} onChange={e => setDraft({ ...draft, file: e.target.files?.[0] ?? null })} /></div>
          <div><Label htmlFor="cat-order">Ordem de exibição</Label><Input id="cat-order" className="mt-2" type="number" value={draft.sortOrder} onChange={e => setDraft({ ...draft, sortOrder: Number(e.target.value) })} /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="line" disabled={busy} onClick={() => setDraft(null)}>Cancelar</Button><Button type="submit" variant="brand" disabled={busy}>{busy ? 'Salvando...' : 'Salvar catálogo'}</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
  </section>;
}
