import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { saveRow, uploadMedia, useAdminRows, useInvalidate } from "@/lib/admin";
import { SimpleList } from "@/components/admin/SimpleList";
import { Card, Pill } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/admin/gallery")({ component: GalleryAdmin });

const CATEGORIES = ["Hair", "Nails", "Makeup", "Bridal", "Skincare", "Lashes & Brows", "Salon"];

function GalleryAdmin() {
  const rows = useAdminRows("gallery_items");
  const invalidate = useInvalidate();
  const ref = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState("Hair");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    let n = rows.data?.length ?? 0;
    try {
      for (const file of Array.from(files)) {
        const path = await uploadMedia(file, "gallery");
        n += 1;
        await saveRow("gallery_items", { media_url: path, media_type: file.type.startsWith("video/") ? "video" : "image", category, title, sort_order: n });
      }
      toast.success("Uploaded");
      setTitle("");
      invalidate("gallery_items");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div>
      <Card className="mb-10">
        <h2 className="text-2xl">Upload photos or videos</h2>
        <p className="mt-1 text-sm text-muted-foreground">Photos are resized automatically for fast loading. Videos up to 50 MB.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="grid gap-1.5"><Label>Category</Label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5"><Label>Caption (optional)</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} /></div>
          <div className="flex items-end">
            <input ref={ref} type="file" accept="image/*,video/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
            <Button onClick={() => ref.current?.click()} disabled={busy} className="w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Choose files</Button>
          </div>
        </div>
      </Card>
      <SimpleList
        table="gallery_items"
        title="Gallery"
        description="Reorder, recaption, add a ‘before’ photo, or remove images."
        noun="photo"
        imageKey="media_url"
        defaults={{ title: "", category: "Hair", media_url: "", before_url: "", is_featured: false }}
        fields={[
          { name: "media_url", label: "Photo / video", type: "image", folder: "gallery", accept: "image/*,video/*" },
          { name: "title", label: "Caption", type: "text" },
          { name: "category", label: "Category", type: "select", options: CATEGORIES.map((c) => ({ value: c, label: c })) },
          { name: "before_url", label: "‘Before’ photo (optional)", type: "image", folder: "gallery" },
          { name: "is_featured", label: "Show on homepage", type: "switch" },
        ]}
        prepare={(v) => ({ ...v, media_type: /\.(mp4|mov|webm|m4v)$/i.test(String(v.media_url)) ? "video" : "image" })}
        itemTitle={(r) => (r.title as string) || "Untitled"}
        itemSubtitle={(r) => r.category as string}
        badge={(r) => (r.is_featured ? <Pill tone="rose">Homepage</Pill> : null)}
      />
    </div>
  );
}
