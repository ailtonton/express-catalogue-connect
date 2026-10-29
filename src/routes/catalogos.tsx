import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { FileText, ArrowUpRight } from 'lucide-react';
import { siteMeta } from '@/lib/site-meta';
import { pdfCatalogsQuery } from '@/lib/catalogs';

export const Route = createFileRoute('/catalogos')({
  head: () => siteMeta('Catálogos EXFAK', 'Baixe os catálogos de produtos do Grupo EXFAK em PDF.', '/catalogos'),
  component: CatalogsPage,
});

function CatalogsPage() {
  const { data = [], isLoading } = useQuery(pdfCatalogsQuery);
  return <main>
    <div className="site-width page-heading"><p className="eyebrow text-primary">MATERIAIS PARA DOWNLOAD</p><h1 className="mt-5">Catálogos<br /><span className="text-primary">EXFAK.</span></h1></div>
    <section className="site-width section">
      {isLoading ? <p className="text-sm text-muted-foreground">Carregando catálogos...</p> : data.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum catálogo disponível no momento.</p> :
        <div className="grid justify-center gap-8 [grid-template-columns:repeat(auto-fill,minmax(220px,306px))]">
          {data.map(c => <a key={c.id} href={c.pdfUrl} target="_blank" rel="noreferrer" className="group block">
            <div className="aspect-[306/500] w-full overflow-hidden rounded-sm border border-border bg-card transition group-hover:border-primary">
              {c.imageUrl ? <img src={c.imageUrl} alt={`Capa do catálogo ${c.title}`} width={306} height={500} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><FileText className="size-12" /></div>}
            </div>
            <h2 className="mt-4 font-display text-xl uppercase">{c.title}</h2>
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">Abrir PDF <ArrowUpRight className="size-3" /></span>
          </a>)}
        </div>}
    </section>
  </main>;
}
