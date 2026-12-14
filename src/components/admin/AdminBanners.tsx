import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BannerSlide, type BannerContent } from "@/components/BannerCarousel";
import type { Banner } from "@/lib/catalog";
import { isInternalPath, isValidHttpUrl } from "@/lib/links";
import { reorderUpdates } from "./reorder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";

type Draft = BannerContent & { id?: string; active: boolean; sort_order: number };

export function AdminBanners() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["banners", "admin"], queryFn: async () => {
    const { data, error } = await supabase.from("banners").select("*").order("sort_order").order("created_at");
    if (error) throw error; return data ?? [];
  }});
  const rows = q.data ?? [];
  const [draft, setDraft] = useState<Draft | null>(null);
  const [deleting, setDeleting] = useState<Banner | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["banners"] });
  const save = useMutation({ mutationFn: async (d: Draft) => {
    const { id, ...input } = d;
    const { error } = id ? await supabase.from("banners").update(input).eq("id", id) : await supabase.from("banners").insert(input);
    if (error) throw error;
  }, onSuccess: () => { setDraft(null); toast.success("Banner saved"); void refresh(); }, onError: () => toast.error("Couldn't save banner.") });
  const update = useMutation({ mutationFn: async (patches: { id: string; sort_order?: number; active?: boolean }[]) => {
    for (const { id, ...patch } of patches) {
      const { error } = await supabase.from("banners").update(patch).eq("id", id);
      if (error) throw error;
    }
  }, onSuccess: () => void refresh(), onError: () => toast.error("Couldn't update banner.") });
  const remove = useMutation({ mutationFn: async (id: string) => {
    const { error } = await supabase.from("banners").delete().eq("id", id); if (error) throw error;
  }, onSuccess: () => { setDeleting(null); toast.success("Banner deleted"); void refresh(); }, onError: () => toast.error("Couldn't delete banner.") });
  return <div>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-bold">Banners</h1><p className="text-sm text-muted-foreground">Home page carousel. When none are active, the Vettly banner appears.</p></div>
      <Button variant="gold" onClick={() => setDraft({ image_url: "", title: "", subtitle: "", button_text: "", link: "", active: true, sort_order: (rows.at(-1)?.sort_order ?? 0) + 10 })}><Plus /> Add banner</Button>
    </div>
    {q.isPending ? <Loader2 className="mx-auto my-16 animate-spin" /> : q.isError ? <Button onClick={() => q.refetch()}>Try again</Button> : <ol className="mt-6 space-y-5">
      {rows.map((b, i) => <li key={b.id} className="rounded-xl border border-border bg-card p-4">
        <div className="pointer-events-none max-w-xl"><BannerSlide banner={b} /></div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-sm"><Switch checked={b.active} onCheckedChange={(active) => update.mutate([{ id: b.id, active }])} />{b.active ? "Live" : "Hidden"}</label>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" disabled={i === 0} aria-label={`Move ${b.title || "banner"} up`} onClick={() => update.mutate(reorderUpdates(rows, i, -1))}><ArrowUp /></Button>
            <Button variant="ghost" size="icon" disabled={i === rows.length - 1} aria-label={`Move ${b.title || "banner"} down`} onClick={() => update.mutate(reorderUpdates(rows, i, 1))}><ArrowDown /></Button>
            <Button variant="ghost" size="icon" aria-label={`Edit ${b.title || "banner"}`} onClick={() => setDraft(b)}><Pencil /></Button>
            <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${b.title || "banner"}`} onClick={() => setDeleting(b)}><Trash2 /></Button>
          </div>
        </div>
      </li>)}
    </ol>}
    <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}><DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
      {draft && <BannerForm key={draft.id ?? "new"} draft={draft} busy={save.isPending} onSave={(d) => save.mutate(d)} onCancel={() => setDraft(null)} />}
    </DialogContent></Dialog>
    <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}><AlertDialogContent>
      <AlertDialogHeader><AlertDialogTitle>Delete banner?</AlertDialogTitle><AlertDialogDescription>{deleting?.title || "This banner"} will be removed.</AlertDialogDescription></AlertDialogHeader>
      <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={(e) => { e.preventDefault(); if (deleting) remove.mutate(deleting.id); }}>Delete</AlertDialogAction></AlertDialogFooter>
    </AlertDialogContent></AlertDialog>
  </div>;
}

function BannerForm({ draft, busy, onSave, onCancel }: { draft: Draft; busy: boolean; onSave: (d: Draft) => void; onCancel: () => void }) {
  const [d, setD] = useState(draft);
  const [error, setError] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    if (d.image_url.trim() && !isValidHttpUrl(d.image_url)) { setError("Enter an image address starting with https://"); return; }
    if (d.link.trim() && !isInternalPath(d.link)) { setError("Use a site path, such as /browse or /ep/21."); return; }
    if (!d.title.trim() && !d.image_url.trim()) { setError("Add a title or an image."); return; }
    setError(""); onSave({ ...d, image_url: d.image_url.trim(), title: d.title.trim(), subtitle: d.subtitle.trim(), button_text: d.button_text.trim(), link: d.link.trim() });
  }
  const field = (key: keyof BannerContent, label: string, limit: number) => <div className="space-y-1.5"><Label htmlFor={`banner-${key}`}>{label}</Label><Input id={`banner-${key}`} value={d[key]} maxLength={limit} onChange={(e) => setD({ ...d, [key]: e.target.value })} /></div>;
  return <form onSubmit={submit} className="space-y-4">
    <DialogHeader><DialogTitle>{draft.id ? "Edit banner" : "Add banner"}</DialogTitle><DialogDescription>Paste an image link. Images are never uploaded.</DialogDescription></DialogHeader>
    <div className="pointer-events-none"><BannerSlide banner={d} /></div>
    {field("image_url", "Image URL (optional)", 2048)}
    <div className="grid gap-3 sm:grid-cols-2">{field("title", "Title", 80)}{field("subtitle", "Subtitle", 160)}</div>
    <div className="grid gap-3 sm:grid-cols-2">{field("button_text", "Button text", 40)}{field("link", "Link (e.g. /browse?main=Tech & Gadgets)", 300)}</div>
    <label className="flex items-center gap-2 text-sm"><Switch checked={d.active} onCheckedChange={(active) => setD({ ...d, active })} />Show on home</label>
    {error && <p className="text-sm text-destructive">{error}</p>}
    <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit" variant="gold" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Save banner</Button></div>
  </form>;
}
