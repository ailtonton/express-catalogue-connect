import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { IMAGE_BUCKET } from "@/lib/catalog";
import { heroSlidesQuery, type HeroSlide } from "@/lib/hero";

type Draft = {
  id: string | null;
  eyebrow: string;
  title: string;
  titleHighlight: string;
  copy: string;
  label: string;
  sortOrder: number;
  active: boolean;
  ctaLabel: string;
  ctaHref: string;
  imagePath: string | null;
  imageUrl: string | null;
  file: File | null;
};

const empty: Draft = {
  id: null,
  eyebrow: "",
  title: "",
  titleHighlight: "",
  copy: "",
  label: "",
  sortOrder: 0,
  active: true,
  ctaLabel: "",
  ctaHref: "",
  imagePath: null,
  imageUrl: null,
  file: null,
};

function toDraft(s: HeroSlide): Draft {
  return {
    id: s.id,
    eyebrow: s.eyebrow,
    title: s.title,
    titleHighlight: s.titleHighlight,
    copy: s.copy,
    label: s.label,
    sortOrder: s.sortOrder,
    active: s.active,
    ctaLabel: s.ctaLabel,
    ctaHref: s.ctaHref,
    imagePath: s.imagePath,
    imageUrl: s.imageUrl,
    file: null,
  };
}

export function HeroManager() {
  const { data: items = [] } = useQuery(heroSlidesQuery);
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: heroSlidesQuery.queryKey });

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      let imagePath = draft.imagePath;
      if (draft.file) {
        if (draft.file.size > 5 * 1024 * 1024) {
          setError("A imagem deve ter até 5MB.");
          return;
        }
        const ext = draft.file.name.split(".").pop() || "jpg";
        const path = `hero/${Date.now().toString(36)}.${ext}`;
        const up = await supabase.storage
          .from(IMAGE_BUCKET)
          .upload(path, draft.file, { contentType: draft.file.type });
        if (up.error) {
          setError("Não foi possível enviar a imagem.");
          return;
        }
        if (draft.imagePath && !draft.imagePath.startsWith("/"))
          await supabase.storage.from(IMAGE_BUCKET).remove([draft.imagePath]);
        imagePath = path;
      }
      if (!imagePath) {
        setError("Selecione uma imagem.");
        return;
      }
      const row = {
        eyebrow: draft.eyebrow.trim(),
        title: draft.title.trim(),
        title_highlight: draft.titleHighlight.trim(),
        copy: draft.copy.trim(),
        label: draft.label.trim(),
        sort_order: draft.sortOrder,
        active: draft.active,
        image_url: imagePath,
        cta_label: draft.ctaLabel.trim(),
        cta_href: draft.ctaHref.trim(),
        updated_at: new Date().toISOString(),
      };
      const res =
        draft.id && !draft.id.startsWith("fallback-")
          ? await supabase.from("hero_slides").update(row).eq("id", draft.id)
          : await supabase.from("hero_slides").insert(row);
      if (res.error) {
        setError("Não foi possível salvar o slide.");
        return;
      }
      await refresh();
      setDraft(null);
    } finally {
      setBusy(false);
    }
  }

  async function remove(s: HeroSlide) {
    if (!confirm("Excluir este slide do carrossel?")) return;
    await supabase.from("hero_slides").delete().eq("id", s.id);
    if (!s.imagePath.startsWith("/"))
      await supabase.storage.from(IMAGE_BUCKET).remove([s.imagePath]);
    refresh();
  }

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl uppercase">Carrossel da página inicial</h2>
        <Button
          variant="brand"
          onClick={() => {
            setError("");
            setDraft({ ...empty, sortOrder: items.length });
          }}
        >
          <Plus /> Novo slide
        </Button>
      </div>
      <div className="mt-6 divide-y divide-border rounded-sm border border-border">
        {items.length === 0 && (
          <p className="p-4 text-sm text-muted-foreground">Nenhum slide cadastrado.</p>
        )}
        {items.map((s) => (
          <div key={s.id} className="flex items-center gap-4 p-4">
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-sm border border-border bg-card">
              {s.imageUrl ? (
                <img src={s.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon className="m-auto mt-5 size-6 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {s.label || s.title.split("\n")[0] || "Slide"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Ordem {s.sortOrder}
                {!s.active && " · Oculto no site"}
                {s.ctaHref && ` · Botão: ${s.ctaLabel || "Saiba mais"} → ${s.ctaHref}`}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Editar slide"
              onClick={() => {
                setError("");
                setDraft(toDraft(s));
              }}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Excluir slide"
              onClick={() => remove(s)}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
      </div>
      <Dialog
        open={!!draft}
        onOpenChange={(o) => {
          if (!o && !busy) setDraft(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogTitle>{draft?.id ? "Editar slide" : "Novo slide"}</DialogTitle>
          <DialogDescription>
            Foto de até 5MB. Use Enter para quebrar linhas no título.
          </DialogDescription>
          {draft && (
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="hero-img">
                  Foto do slide {draft.imagePath && "(deixe vazio para manter a atual)"}
                </Label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-sm border border-border bg-card">
                    {draft.file ? (
                      <img
                        src={URL.createObjectURL(draft.file)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : draft.imageUrl ? (
                      <img src={draft.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="m-auto mt-7 size-6 text-muted-foreground" />
                    )}
                  </div>
                  <Input
                    id="hero-img"
                    type="file"
                    accept="image/*"
                    required={!draft.imagePath}
                    onChange={(e) => setDraft({ ...draft, file: e.target.files?.[0] ?? null })}
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="hero-eyebrow">Chamada pequena (acima do título)</Label>
                <Input
                  id="hero-eyebrow"
                  className="mt-2"
                  value={draft.eyebrow}
                  onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="hero-title">Título (parte branca)</Label>
                <Textarea
                  id="hero-title"
                  className="mt-2"
                  rows={3}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="hero-highlight">Título (parte amarela)</Label>
                <Textarea
                  id="hero-highlight"
                  className="mt-2"
                  rows={3}
                  value={draft.titleHighlight}
                  onChange={(e) => setDraft({ ...draft, titleHighlight: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="hero-copy">Texto de apoio</Label>
                <Textarea
                  id="hero-copy"
                  className="mt-2"
                  rows={3}
                  value={draft.copy}
                  onChange={(e) => setDraft({ ...draft, copy: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="hero-cta">Botão de chamada (opcional)</Label>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <Input
                    id="hero-cta"
                    placeholder="Texto do botão, ex.: Ver catálogos"
                    value={draft.ctaLabel}
                    onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
                  />
                  <Input
                    aria-label="Destino do botão"
                    placeholder="Destino, ex.: /catalogos"
                    value={draft.ctaHref}
                    onChange={(e) => setDraft({ ...draft, ctaHref: e.target.value })}
                  />
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Deixe vazio para mostrar os botões padrão da página inicial.
                </p>
              </div>
              <div>
                <Label htmlFor="hero-label">Rótulo do slide (canto inferior)</Label>
                <Input
                  id="hero-label"
                  className="mt-2"
                  value={draft.label}
                  onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="hero-order">Ordem de exibição</Label>
                <Input
                  id="hero-order"
                  className="mt-2"
                  type="number"
                  value={draft.sortOrder}
                  onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
                />
              </div>
              <label className="flex items-center gap-3 text-sm sm:col-span-2">
                <Switch
                  checked={draft.active}
                  onCheckedChange={(v) => setDraft({ ...draft, active: v })}
                />{" "}
                Exibir no site
              </label>
              {error && (
                <p role="alert" className="text-sm text-destructive sm:col-span-2">
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button type="button" variant="line" disabled={busy} onClick={() => setDraft(null)}>
                  Cancelar
                </Button>
                <Button type="submit" variant="brand" disabled={busy}>
                  {busy ? "Salvando..." : "Salvar slide"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
