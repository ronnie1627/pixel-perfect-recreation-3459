import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_SETTINGS, settingsQuery, type Settings, type SettingKey } from "@/lib/catalog";
import { isValidHttpUrl } from "@/lib/links";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminSettings() {
  const q = useQuery(settingsQuery);
  if (q.isPending) return <Loader2 className="mx-auto my-16 animate-spin" aria-label="Loading settings" />;
  if (q.isError) return <Button variant="outline" onClick={() => q.refetch()}>Try again</Button>;
  return <SettingsForm key={JSON.stringify(q.data)} initial={q.data ?? DEFAULT_SETTINGS} />;
}

function SettingsForm({ initial }: { initial: Settings }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: async () => {
      const rows = (Object.keys(values) as SettingKey[]).map((key) => ({ key, value: values[key].trim(), updated_at: new Date().toISOString() }));
      const { error } = await supabase.from("settings").upsert(rows);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Settings saved"); void qc.invalidateQueries({ queryKey: ["settings"] }); },
    onError: () => toast.error("Couldn't save settings."),
  });
  function submit(e: FormEvent) {
    e.preventDefault();
    const instagram = values.instagram_url.trim();
    if (instagram && (!isValidHttpUrl(instagram) || !/(^|\.)instagram\.com$/i.test(new URL(instagram).hostname))) {
      setError("Enter your Instagram profile URL."); return;
    }
    if ([values.us_tag, values.in_tag].some((t) => t && !/^[A-Za-z0-9_-]{1,100}$/.test(t.trim()))) {
      setError("Tracking IDs can contain letters, numbers, dashes and underscores."); return;
    }
    setError(""); save.mutate();
  }
  const field = (key: SettingKey, label: string, hint: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={key}>{label}</Label>
      <Input id={key} value={values[key]} maxLength={key === "announcement_text" ? 500 : 300}
        onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
  return <form onSubmit={submit} className="max-w-2xl space-y-6">
    <h1 className="text-3xl font-bold">Settings</h1>
    {field("announcement_text", "Announcement text", "Shown in the moving bar at the top of every public page.")}
    {field("instagram_url", "Instagram profile URL", "Used by Follow on Instagram and the Contact page. Leave empty to hide the button.")}
    <div className="grid gap-4 sm:grid-cols-2">
      {field("us_tag", "US Amazon tracking ID", "Used by Add all to my Amazon cart (United States).")}
      {field("in_tag", "India Amazon tracking ID", "Used by Add all to my Amazon cart (India).")}
    </div>
    {error && <p className="text-sm text-destructive">{error}</p>}
    <Button type="submit" variant="gold" disabled={save.isPending}>{save.isPending ? <Loader2 className="animate-spin" /> : <Save />} Save settings</Button>
  </form>;
}
