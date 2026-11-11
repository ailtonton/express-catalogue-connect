import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ctaTarget } from "@/lib/hero-cta";
import type { HeroSlide } from "@/lib/hero";

/** Hero buttons: the slide's own call-to-action when set, otherwise the site defaults. */
export function HeroCta({ slide }: { slide: HeroSlide }) {
  const cta = ctaTarget(slide);
  if (cta.kind === "none") {
    return (
      <div className="mt-7 flex flex-wrap gap-3">
        <Button variant="brand" size="lg" className="h-12 px-6 text-xs" asChild>
          <Link to="/produtos">
            Explore nossas ferramentas <ArrowUpRight />
          </Link>
        </Button>
        <Button variant="line" className="h-12 px-5 text-xs" asChild>
          <Link to="/sobre">
            Conheça a 5maxx <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  }
  if (cta.kind === "external") {
    return (
      <div className="mt-7 flex flex-wrap gap-3">
        <Button variant="brand" size="lg" className="h-12 px-6 text-xs" asChild>
          <a href={cta.href} target="_blank" rel="noreferrer">
            {cta.label} <ArrowUpRight />
          </a>
        </Button>
      </div>
    );
  }
  return (
    <div className="mt-7 flex flex-wrap gap-3">
      <Button variant="brand" size="lg" className="h-12 px-6 text-xs" asChild>
        <Link to={cta.href as never}>
          {cta.label} <ArrowUpRight />
        </Link>
      </Button>
    </div>
  );
}
