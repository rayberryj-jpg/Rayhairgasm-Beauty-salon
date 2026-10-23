import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { isStoragePath, toBrowserSignedUrl } from "@/lib/media";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured.");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/** Everything the public website needs, in one request. Public data only. */
export const getSiteContent = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicClient();
  const [settings, hours, closures, categories, services, staff, promotions, gallery, testimonials] =
    await Promise.all([
      db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      db.from("opening_hours").select("*").order("weekday"),
      db.from("closures").select("closed_on, reason").gte("closed_on", new Date().toISOString().slice(0, 10)).order("closed_on"),
      db.from("service_categories").select("*").order("sort_order"),
      db.from("services").select("*").order("sort_order"),
      db.from("staff").select("id, name, role, bio, photo_url, working_days, category_ids, is_bookable, sort_order").order("sort_order"),
      db.from("promotions").select("*").order("sort_order"),
      db.from("gallery_items").select("*").order("sort_order"),
      db.from("testimonials").select("*").order("sort_order"),
    ]);

  const firstError = [settings, hours, closures, categories, services, staff, promotions, gallery, testimonials].find(
    (r) => r.error,
  )?.error;
  if (firstError) throw new Error(`Could not load salon content: ${firstError.message}`);

  const paths = new Set<string>();
  const s = settings.data;
  [s?.logo_url, s?.hero_image, s?.about_image].forEach((p) => isStoragePath(p) && paths.add(p));
  categories.data?.forEach((c) => isStoragePath(c.image_url) && paths.add(c.image_url));
  services.data?.forEach((c) => isStoragePath(c.image_url) && paths.add(c.image_url));
  staff.data?.forEach((c) => isStoragePath(c.photo_url) && paths.add(c.photo_url));
  gallery.data?.forEach((g) => {
    if (isStoragePath(g.media_url)) paths.add(g.media_url);
    if (isStoragePath(g.before_url)) paths.add(g.before_url);
  });

  const media: Record<string, string> = {};
  if (paths.size > 0) {
    const { data } = await db.storage.from("media").createSignedUrls([...paths], 60 * 60 * 24 * 7);
    const browserBase = process.env["VITE_SUPABASE_URL"] ?? import.meta.env.VITE_SUPABASE_URL ?? "";
    data?.forEach((d) => {
      if (d.path && d.signedUrl) media[d.path] = toBrowserSignedUrl(d.signedUrl, browserBase);
    });
  }

  return {
    settings: s,
    hours: hours.data ?? [],
    closures: closures.data ?? [],
    categories: categories.data ?? [],
    services: services.data ?? [],
    staff: staff.data ?? [],
    promotions: promotions.data ?? [],
    gallery: gallery.data ?? [],
    testimonials: testimonials.data ?? [],
    media,
  };
});
