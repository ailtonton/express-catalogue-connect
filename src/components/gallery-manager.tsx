import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { IMAGE_BUCKET } from '@/lib/catalog';
import { galleryQuery } from '@/lib/gallery';

type Draft = { id: string | null; caption: string; sortOrder: number; imagePath: string | null; file: File | null };

export function GalleryManager() {
  const { data: items = [] } = useQuery(galleryQuery);
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = () => qc.invalidateQueries({ queryKey: galleryQuery.queryKey });

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true); setError('');
    try {
      let imagePath = draft.imagePath;
      if (draft.file) {
        if (draft.file.size > 5 * 1024 * 1024) { setError('A imagem deve ter até 5MB.'); return; }
        const ext = draft.file.name.split('.').pop() || 'jpg';
        const path = `galeria/${Date.now().toString(36)}.${ext}`;
        const up = await supabase.storage.from(IMAGE_BUCKET).upload(path, draft.file, { contentType: draft.file.type });
        if (up.error) { setError('Não foi possível enviar a imagem.'); return; }
        if (draft.imagePath) await supabase.storage.from(IMAGE_BUCKET).remove([draft.imagePath]);
        imagePath = path;
      }
      if (!imagePath) { setError('Selecione uma imagem.'); return; }
      const row = { caption: draft.caption.trim(), sort_order: draft.sortOrder, image_url: imagePath, updated_at: new Date().toISOString() };
      const res = draft.id ? await supabase.from('gallery_images').update(row).eq('id', draft.id) : await supabase.from('gallery_images').insert(row);
      if (res.error) { setError('Não foi possível salvar a imagem.'); return; }
      await refresh(); setDraft(null);
    } finally { setBusy(false); }
  }

  async function remove(id: string, path: string) {
    if (!confirm('Excluir esta imagem da galeria?')) return;
    await supabase.from('gallery_images').delete().eq('id', id);
    await supabase.storage.from(IMAGE_BUCKET).remove([path]);
    refresh();
  }

  return <section className="mt-10">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className="font-display text-3xl uppercase">Galeria da página A 5maxx</h2>
      <Button variant="brand" onClick={() => { setError(''); setDraft({ id: null, caption: '', sortOrder: items.length, imagePath: null, file: null }); }}><Plus /> Nova imagem</Button>
    </div>
    <div className="mt-6 divide-y divide-border rounded-sm border border-border">
      {items.length === 0 && <p className="p-4 text-sm text-muted-foreground">Nenhuma imagem cadastrada.</p>}
      {items.map(g => <div key={g.id} className="flex items-center gap-4 p-4">
        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-sm border border-border bg-card">{g.imageUrl ? <img src={g.imageUrl} alt="" className="h-full w-full object-cover" /> : <ImageIcon className="m-auto mt-5 size-6 text-muted-foreground" />}</div>
        <p className="min-w-0 flex-1 truncate text-sm">{g.caption || <span className="text-muted-foreground">Sem legenda</span>}</p>
        <Button variant="ghost" size="icon" aria-label="Editar imagem" onClick={() => { setError(''); setDraft({ id: g.id, caption: g.caption, sortOrder: g.sortOrder, imagePath: g.imagePath, file: null }); }}><Pencil /></Button>
        <Button variant="ghost" size="icon" aria-label="Excluir imagem" onClick={() => remove(g.id, g.imagePath)}><Trash2 /></Button>
      </div>)}
    </div>
    <Dialog open={!!draft} onOpenChange={o => { if (!o && !busy) setDraft(null); }}>
      <DialogContent>
        <DialogTitle>{draft?.id ? 'Editar imagem' : 'Nova imagem'}</DialogTitle>
        <DialogDescription>Imagens de até 5MB. A legenda é opcional.</DialogDescription>
        {draft && <form onSubmit={save} className="space-y-4">
          <div><Label htmlFor="gal-img">Imagem {draft.imagePath && '(deixe vazio para manter a atual)'}</Label><Input id="gal-img" className="mt-2" type="file" accept="image/*" required={!draft.imagePath} onChange={e => setDraft({ ...draft, file: e.target.files?.[0] ?? null })} /></div>
          <div><Label htmlFor="gal-cap">Legenda</Label><Input id="gal-cap" className="mt-2" value={draft.caption} onChange={e => setDraft({ ...draft, caption: e.target.value })} /></div>
          <div><Label htmlFor="gal-order">Ordem de exibição</Label><Input id="gal-order" className="mt-2" type="number" value={draft.sortOrder} onChange={e => setDraft({ ...draft, sortOrder: Number(e.target.value) })} /></div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="line" disabled={busy} onClick={() => setDraft(null)}>Cancelar</Button><Button type="submit" variant="brand" disabled={busy}>{busy ? 'Salvando...' : 'Salvar imagem'}</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
  </section>;
}
