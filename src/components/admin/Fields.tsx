import { useRef, useState, type ReactNode } from "react";
import { ImagePlus, Loader2, Trash2, Film } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { uploadMedia, useMediaUrl } from "@/lib/admin";
import { cn } from "@/lib/utils";

export type FieldDef =
  | { name: string; label: string; type: "text" | "email" | "tel" | "url" | "date" | "time"; placeholder?: string; help?: string; required?: boolean; max?: number }
  | { name: string; label: string; type: "number"; min?: number; max?: number; step?: number; help?: string }
  | { name: string; label: string; type: "textarea"; rows?: number; help?: string; max?: number }
  | { name: string; label: string; type: "switch"; help?: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; help?: string }
  | { name: string; label: string; type: "checkboxes"; options: { value: string | number; label: string }[]; help?: string }
  | { name: string; label: string; type: "image"; folder: string; help?: string; accept?: string }
  | { name: string; label: string; type: "color"; help?: string };

export type Values = Record<string, unknown>;

export function FieldShell({ label, help, children, htmlFor }: { label: string; help?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor} className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{label}</Label>
      {children}
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
    </div>
  );
}

const ACCENTS = ["#B8806B", "#C9A27E", "#A86F6F", "#8C6A5D", "#B79A72"];

export function FieldsRenderer({ fields, values, onChange }: { fields: FieldDef[]; values: Values; onChange: (name: string, value: unknown) => void }) {
  return (
    <div className="grid gap-5">
      {fields.map((f) => {
        const id = `f-${f.name}`;
        const v = values[f.name];
        switch (f.type) {
          case "textarea":
            return (
              <FieldShell key={f.name} label={f.label} help={f.help} htmlFor={id}>
                <Textarea id={id} rows={f.rows ?? 4} maxLength={f.max ?? 4000} value={(v as string) ?? ""} onChange={(e) => onChange(f.name, e.target.value)} />
              </FieldShell>
            );
          case "number":
            return (
              <FieldShell key={f.name} label={f.label} help={f.help} htmlFor={id}>
                <Input id={id} type="number" min={f.min} max={f.max} step={f.step ?? 1} value={v === null || v === undefined ? "" : String(v)}
                  onChange={(e) => onChange(f.name, e.target.value === "" ? null : Number(e.target.value))} />
              </FieldShell>
            );
          case "switch":
            return (
              <div key={f.name} className="flex items-center justify-between gap-4 rounded-md border border-border bg-background p-3">
                <div>
                  <Label htmlFor={id} className="text-sm">{f.label}</Label>
                  {f.help && <p className="text-xs text-muted-foreground">{f.help}</p>}
                </div>
                <Switch id={id} checked={!!v} onCheckedChange={(c) => onChange(f.name, c)} />
              </div>
            );
          case "select":
            return (
              <FieldShell key={f.name} label={f.label} help={f.help} htmlFor={id}>
                <select id={id} value={(v as string) ?? ""} onChange={(e) => onChange(f.name, e.target.value || null)}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                  {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </FieldShell>
            );
          case "checkboxes": {
            const arr = (v as (string | number)[]) ?? [];
            return (
              <FieldShell key={f.name} label={f.label} help={f.help}>
                <div className="flex flex-wrap gap-2">
                  {f.options.map((o) => {
                    const checked = arr.includes(o.value);
                    return (
                      <label key={String(o.value)} className={cn("flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm", checked ? "border-foreground bg-secondary" : "border-border")}>
                        <Checkbox checked={checked} onCheckedChange={(c) => onChange(f.name, c ? [...arr, o.value] : arr.filter((x) => x !== o.value))} />
                        {o.label}
                      </label>
                    );
                  })}
                </div>
              </FieldShell>
            );
          }
          case "image":
            return (
              <FieldShell key={f.name} label={f.label} help={f.help}>
                <ImageInput value={(v as string) ?? ""} folder={f.folder} accept={f.accept} onChange={(p) => onChange(f.name, p)} />
              </FieldShell>
            );
          case "color":
            return (
              <FieldShell key={f.name} label={f.label} help={f.help} htmlFor={id}>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENTS.map((c) => (
                    <button key={c} type="button" onClick={() => onChange(f.name, c)} aria-label={`Use colour ${c}`}
                      className={cn("h-8 w-8 rounded-full border-2", v === c ? "border-foreground" : "border-transparent")} style={{ backgroundColor: c }} />
                  ))}
                  <input id={id} type="color" value={(v as string) || "#B8806B"} onChange={(e) => onChange(f.name, e.target.value)} className="h-8 w-12 cursor-pointer rounded border border-input bg-background" />
                  <Button type="button" variant="ghost" size="sm" onClick={() => onChange(f.name, "")}>Default</Button>
                </div>
              </FieldShell>
            );
          default:
            return (
              <FieldShell key={f.name} label={f.label} help={f.help} htmlFor={id}>
                <Input id={id} type={f.type} placeholder={f.placeholder} required={f.required} maxLength={f.max ?? 500}
                  value={(v as string) ?? ""} onChange={(e) => onChange(f.name, f.type === "date" && !e.target.value ? null : e.target.value)} />
              </FieldShell>
            );
        }
      })}
    </div>
  );
}

export function ImageInput({ value, folder, onChange, accept = "image/*" }: { value: string; folder: string; onChange: (path: string) => void; accept?: string }) {
  const url = useMediaUrl(value);
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const isVideo = /\.(mp4|mov|webm|m4v)$/i.test(value);
  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadMedia(file, folder));
      toast.success("Uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }
  return (
    <div className="flex items-center gap-4">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
        {url ? (isVideo ? <Film className="h-6 w-6 text-muted-foreground" /> : <img src={url} alt="" className="h-full w-full object-cover" />) : <ImagePlus className="h-6 w-6 text-muted-foreground" />}
      </div>
      <div className="flex flex-col gap-2">
        <input ref={ref} type="file" accept={accept} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => ref.current?.click()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} {value ? "Replace" : "Upload"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            <Trash2 className="h-4 w-4" /> Remove
          </Button>
        )}
      </div>
    </div>
  );
}

export function EditDialog({ open, onOpenChange, title, fields, initial, onSave }: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  fields: FieldDef[];
  initial: Values;
  onSave: (values: Values) => Promise<void>;
}) {
  const [values, setValues] = useState<Values>(initial);
  const [saving, setSaving] = useState(false);
  const [lastInitial, setLastInitial] = useState(initial);
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setValues(initial);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
      onOpenChange(false);
      toast.success("Saved");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">{title}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-6">
          <FieldsRenderer fields={fields} values={values} onChange={(n, v) => setValues((s) => ({ ...s, [n]: v }))} />
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
