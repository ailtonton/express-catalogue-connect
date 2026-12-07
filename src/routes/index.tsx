import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, MoveDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroCta } from "@/components/hero-cta";
import { siteMeta } from "@/lib/site-meta";
import { HomeSearch } from "@/components/home-search";
import { staticImages } from "@/lib/static-images";
import { useQuery } from "@tanstack/react-query";
import { catalogQuery } from "@/lib/catalog";
import { heroSlidesQuery, fallbackSlides } from "@/lib/hero";
import { ProductArt } from "@/components/product-art";
import { UsageBadges } from "@/components/usage-badge";
export const Route = createFileRoute("/")({
  component: Index,
  head: () =>
    siteMeta(
      "Ferramentas premium para profissionais",
      "5maxx, a linha premium do Grupo EXFAK. Ferramentas para envelopamento automotivo, comunicação visual e arquitetura.",
      "/",
    ),
});
function Index() {
  const { data: products = [], error: catalogError } = useQuery(catalogQuery);
  const { data: allSlides } = useQuery(heroSlidesQuery);
  const slides = (allSlides ?? fallbackSlides).filter((s) => s.active);
  const [slide, setSlide] = useState(0);
  const current = slides[Math.min(slide, slides.length - 1)];
  if (!current) return null;
  const count = slides.length;
  return (
    <main>
      <section className="hero">
        <img
          key={current.imagePath}
          src={current.imageUrl ?? current.imagePath}
          alt={current.label || "Destaque 5maxx"}
          className="hero-photo"
          width={1920}
          height={1088}
          fetchPriority="high"
        />
        <div className="site-width hero-content">
          <div key={current.id} className="reveal">
            <p className="eyebrow text-primary">{current.eyebrow}</p>
            <h1 className="display-heading mt-6 whitespace-pre-line">
              {current.title}
              {current.titleHighlight && (
                <>
                  <br />
                  <span className="text-primary">{current.titleHighlight}</span>
                </>
              )}
            </h1>
            <p className="hero-caption mt-5">{current.copy}</p>
            <HeroCta slide={current} />
            <HomeSearch />
          </div>
        </div>
        <div className="hero-bottom site-width flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="hero-index">
              <span className="text-primary">0{Math.min(slide, count - 1) + 1}</span>
              <span className="text-muted-foreground"> / {String(count).padStart(2, "0")}</span>
            </span>
            <div className="flex gap-2">
              {slides.map((s, i) => (
                <Button
                  key={s.id}
                  variant="ghost"
                  aria-label={`Exibir ${s.label || `slide ${i + 1}`}`}
                  onClick={() => setSlide(i)}
                  className="h-7 p-0"
                >
                  <span
                    className={`hero-line ${Math.min(slide, count - 1) === i ? "selected" : ""}`}
                  />
                </Button>
              ))}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Imagem anterior"
              onClick={() => setSlide((slide + count - 1) % count)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Próxima imagem"
              onClick={() => setSlide((slide + 1) % count)}
            >
              <ChevronRight />
            </Button>
          </div>
          <div className="hero-note flex items-center gap-4">
            {current.label}
            <MoveDown size={16} />
          </div>
        </div>
      </section>
      <section className="trust-band">
        <div className="site-width grid grid-cols-2 gap-5 md:grid-cols-4">
          {[
            { image: staticImages.categoryEspatulas, title: "Espátulas", categoria: "espatulas" },
            { image: staticImages.categoryEstiletes, title: "Estiletes", categoria: "estiletes" },
            { image: staticImages.categoryLaminas, title: "Lâminas", categoria: "laminas" },
            { image: staticImages.categoryMaquinas, title: "Máquinas", categoria: "maquinas-equip" },
          ].map((c) => (
            <Link
              key={c.categoria}
              to="/produtos"
              search={{ categoria: c.categoria }}
              className="trust-card"
            >
              <img src={c.image} alt={`Categoria ${c.title}`} loading="lazy" />
              <div className="flex items-center justify-between gap-2">
                <strong>{c.title}</strong>
                <ArrowUpRight size={16} />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="paper-section section">
        <div className="site-width">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">FEITAS PARA O SEU UNIVERSO</p>
              <h2 className="section-heading mt-4">
                UMA FERRAMENTA CERTA.
                <br />
                INFINITAS POSSIBILIDADES.
              </h2>
            </div>
            <p className="max-w-xs text-xs leading-6 text-paper-muted">
              Soluções que acompanham sua técnica e elevam
              <br className="hidden md:block" /> o nível de cada projeto.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {slides.slice(0, 3).map((s, i) => (
              <Link key={s.id} to="/produtos" className="category-card">
                <img
                  src={s.imageUrl ?? s.imagePath}
                  alt={s.label}
                  width={1024}
                  height={768}
                  loading="lazy"
                />
                <div className="category-caption flex items-end justify-between">
                  <div>
                    <span>0{i + 1} / LINHA PROFISSIONAL</span>
                    <h3 className="mt-2">{s.label}</h3>
                  </div>
                  <ArrowUpRight className="text-primary" size={24} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section most-searched">
        <div className="site-width">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-muted-foreground">MAIS BUSCADOS</p>
              <h2 className="section-heading mt-4">PRODUTOS MAIS BUSCADOS.</h2>
            </div>
            <Button variant="line" asChild>
              <Link to="/produtos">
                Ver todas as ferramentas <ArrowUpRight />
              </Link>
            </Button>
          </div>
          {catalogError && (
            <p role="alert" className="mt-8 text-sm text-muted-foreground">
              Não foi possível atualizar os produtos agora. Tente novamente em instantes.
            </p>
          )}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 3).map((p, i) => (
              <Link key={p.id} to="/produtos" search={{ produto: p.id }} className="product-card">
                <div className="product-image">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} loading="lazy" />
                  ) : (
                    <ProductArt kind={i} />
                  )}
                  <UsageBadges ids={p.usages} />
                </div>
                <div className="p-6">
                  <p className="text-2xs font-semibold uppercase text-primary">
                    {p.categoryLabel}
                  </p>
                  <h3 className="mt-3">{p.name}</h3>
                  <p className="mt-3 text-xs leading-6 text-muted-foreground">{p.tagline}</p>
                  <span className="mt-5 flex items-center gap-2 text-xs font-bold">
                    Conhecer ferramenta <ArrowUpRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-primary py-12 text-primary-foreground">
        <div className="site-width flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-mini font-bold uppercase">CRESÇA COM A 5MAXX</p>
            <h2 className="section-heading mt-3">EXCELÊNCIA QUE GERA PARCERIAS.</h2>
          </div>
          <Button
            variant="default"
            className="h-12 bg-background text-foreground hover:bg-secondary"
            asChild
          >
            <Link to="/revendedores">
              Seja um revendedor <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
