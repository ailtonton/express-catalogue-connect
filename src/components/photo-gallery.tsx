import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { galleryQuery } from '@/lib/gallery';

export function PhotoGallery() {
  const { data: items = [] } = useQuery(galleryQuery);
  const [open, setOpen] = useState<number | null>(null);
  const shown = items.filter(i => i.imageUrl);
  const go = (d: number) => setOpen(o => (o === null ? o : (o + d + shown.length) % shown.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!shown.length) return null;
  const current = open !== null ? shown[open] : null;

  return <section className="section site-width">
    <p className="eyebrow text-primary">GALERIA</p>
    <h2 className="section-heading mt-4">5MAXX EM AÇÃO.</h2>
    <div className="mt-10 columns-2 gap-4 md:columns-3">
      {shown.map((g, i) => <button key={g.id} type="button" onClick={() => setOpen(i)} className="group relative mb-4 block w-full overflow-hidden rounded-sm border border-border" aria-label={g.caption || 'Ampliar imagem'}>
        <img src={g.imageUrl!} alt={g.caption} loading="lazy" className="w-full transition-transform duration-500 group-hover:scale-105" />
        {g.caption && <span className="absolute inset-x-0 bottom-0 bg-background/80 px-3 py-2 text-left text-xs opacity-0 transition-opacity group-hover:opacity-100">{g.caption}</span>}
      </button>)}
    </div>
    {current && <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4" onClick={() => setOpen(null)}>
      <button type="button" aria-label="Fechar" className="header-icon absolute right-4 top-4" onClick={() => setOpen(null)}><X /></button>
      {shown.length > 1 && <button type="button" aria-label="Anterior" className="header-icon absolute left-4" onClick={e => { e.stopPropagation(); go(-1); }}><ChevronLeft /></button>}
      <figure className="max-h-full max-w-5xl" onClick={e => e.stopPropagation()}>
        <img src={current.imageUrl!} alt={current.caption} className="max-h-[80vh] w-auto rounded-sm" />
        {current.caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{current.caption}</figcaption>}
      </figure>
      {shown.length > 1 && <button type="button" aria-label="Próxima" className="header-icon absolute right-4" onClick={e => { e.stopPropagation(); go(1); }}><ChevronRight /></button>}
    </div>}
  </section>;
}
