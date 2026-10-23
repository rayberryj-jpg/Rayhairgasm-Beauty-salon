import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { resolveMedia } from "@/lib/media";

export type Tables = Database["public"]["Tables"];
export type Row<T extends keyof Tables> = Tables[T]["Row"];

// The dashboard edits many tables through one generic code path; the typed
// client is too strict for dynamic table names, so we use a loose handle here.
// Row-level security still restricts every write to the salon owner.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = supabase as any;

export function useAdminRows<T extends keyof Tables>(table: T, order: string = "sort_order") {
  return useQuery({
    queryKey: ["admin", table],
    queryFn: async (): Promise<Row<T>[]> => {
      const { data, error } = await db.from(table).select("*").order(order, { ascending: true });
      if (error) throw error;
      return data as Row<T>[];
    },
  });
}

export function useInvalidate() {
  const qc = useQueryClient();
  return (table?: string) => {
    if (table) qc.invalidateQueries({ queryKey: ["admin", table] });
    qc.invalidateQueries({ queryKey: ["site-content"] });
  };
}

export async function saveRow(table: string, values: Record<string, unknown>, id?: string | number, idColumn = "id") {
  const query = id !== undefined ? db.from(table).update(values).eq(idColumn, id) : db.from(table).insert(values);
  const { error } = await query;
  if (error) throw new Error(error.message);
}

export async function deleteRow(table: string, id: string) {
  const { error } = await db.from(table).delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/** Move an item up/down and persist a clean 1..n sort order. */
export async function moveRow<T extends { id: string; sort_order: number }>(table: string, rows: T[], index: number, dir: -1 | 1) {
  const target = index + dir;
  if (target < 0 || target >= rows.length) return;
  const next = [...rows];
  [next[index], next[target]] = [next[target], next[index]];
  await Promise.all(
    next.map((r, i) => (r.sort_order !== i + 1 ? db.from(table).update({ sort_order: i + 1 }).eq("id", r.id) : null)),
  );
}

async function compressImage(file: File, maxSize = 2000): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), type, 0.85));
}

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

/** Upload a photo or video to salon media storage. Returns the stored path. */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");
  if (!isImage && !isVideo) throw new Error("Please choose an image or video file.");
  const blob = isImage ? await compressImage(file) : file;
  if (blob.size > MAX_UPLOAD_BYTES) throw new Error("File is larger than 50 MB.");
  const ext = isImage ? (blob.type === "image/png" ? "png" : blob.type === "image/gif" ? "gif" : blob.type === "image/svg+xml" ? "svg" : "jpg") : (file.name.split(".").pop() || "mp4").toLowerCase();
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, blob, {
    contentType: blob.type || file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

export async function removeMedia(paths: (string | null | undefined)[]) {
  const stored = paths.filter((p): p is string => !!p && !p.startsWith("asset:") && !/^https?:/.test(p));
  if (stored.length) await supabase.storage.from("media").remove(stored);
}

/** Preview URL for any stored image reference. */
export function useMediaUrl(path: string | null | undefined) {
  const needsSigning = !!path && !path.startsWith("asset:") && !/^https?:/.test(path);
  const q = useQuery({
    queryKey: ["media-url", path],
    enabled: needsSigning,
    staleTime: 50 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from("media").createSignedUrl(path!, 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
  return needsSigning ? (q.data ?? "") : resolveMedia(path);
}
