import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveRow, useAdminRows, useInvalidate } from "@/lib/admin";
import { AdminHeader, Card } from "@/components/admin/AdminUi";
import { FieldsRenderer, type FieldDef, type Values } from "@/components/admin/Fields";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: SettingsAdmin });

const SECTIONS: { title: string; fields: FieldDef[] }[] = [
  { title: "Brand", fields: [
    { name: "salon_name", label: "Salon name", type: "text", required: true },
    { name: "tagline", label: "Tagline", type: "text" },
    { name: "logo_url", label: "Logo (optional — replaces the name in the header)", type: "image", folder: "brand" },
    { name: "accent_color", label: "Accent colour", type: "color" },
  ] },
  { title: "Homepage", fields: [
    { name: "hero_title", label: "Headline", type: "text" },
    { name: "hero_subtitle", label: "Brand statement", type: "textarea", rows: 2 },
    { name: "hero_image", label: "Main photo", type: "image", folder: "brand" },
    { name: "intro_title", label: "Introduction title", type: "text" },
    { name: "intro_text", label: "Introduction text", type: "textarea", rows: 4 },
  ] },
  { title: "About page", fields: [
    { name: "about_story", label: "Our story", type: "textarea", rows: 5 },
    { name: "about_philosophy", label: "Philosophy", type: "textarea", rows: 4 },
    { name: "about_care", label: "Customer care", type: "textarea", rows: 4 },
    { name: "years_experience", label: "Years of experience", type: "number", min: 0, max: 100 },
    { name: "about_image", label: "Salon photo", type: "image", folder: "brand" },
  ] },
  { title: "Contact & location", fields: [
    { name: "phone", label: "Phone", type: "tel" },
    { name: "whatsapp", label: "WhatsApp number (with country code, digits only)", type: "tel", placeholder: "447700900321" },
    { name: "email", label: "Email", type: "email" },
    { name: "address_line", label: "Street address", type: "text" },
    { name: "city", label: "Town / city", type: "text" },
    { name: "postcode", label: "Postcode", type: "text" },
    { name: "map_query", label: "Map location", type: "text", help: "Address or place name used for the map." },
  ] },
  { title: "Social & reviews", fields: [
    { name: "instagram_url", label: "Instagram link", type: "url" },
    { name: "tiktok_url", label: "TikTok link", type: "url" },
    { name: "facebook_url", label: "Facebook link", type: "url" },
    { name: "google_reviews_url", label: "Google reviews link", type: "url" },
  ] },
  { title: "Online booking", fields: [
    { name: "booking_enabled", label: "Accept online bookings", type: "switch", help: "When off, the booking page offers WhatsApp booking instead." },
    { name: "require_email", label: "Require client email", type: "switch" },
    { name: "slot_interval_minutes", label: "Time between start times (minutes)", type: "number", min: 5, max: 120, step: 5 },
    { name: "booking_notice_hours", label: "Minimum notice (hours)", type: "number", min: 0, max: 168 },
    { name: "booking_window_days", label: "How far ahead clients can book (days)", type: "number", min: 1, max: 365 },
    { name: "booking_policy", label: "Booking policy", type: "textarea", rows: 3 },
    { name: "currency", label: "Currency code", type: "text", help: "e.g. GBP, EUR, USD" },
    { name: "timezone", label: "Time zone", type: "text", help: "e.g. Europe/London" },
  ] },
];

function SettingsAdmin() {
  const rows = useAdminRows("site_settings", "id");
  const invalidate = useInvalidate();
  const [values, setValues] = useState<Values>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (rows.data?.[0]) setValues(rows.data[0] as unknown as Values); }, [rows.data]);

  async function save() {
    setSaving(true);
    try {
      const payload: Values = {};
      SECTIONS.flatMap((s) => s.fields).forEach((f) => (payload[f.name] = values[f.name] ?? ""));
      payload.whatsapp = String(payload.whatsapp ?? "").replace(/[^0-9]/g, "");
      await saveRow("site_settings", payload, 1);
      invalidate("site_settings");
      toast.success("Website updated");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (rows.isLoading) return <Loader2 className="h-5 w-5 animate-spin" />;
  return (
    <div>
      <AdminHeader title="Website settings" description="Your salon's name, text, photos, contact details and booking rules."
        actions={<Button onClick={save} disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</Button>} />
      <div className="grid gap-6">
        {SECTIONS.map((s) => (
          <Card key={s.title}>
            <h2 className="mb-5 text-2xl">{s.title}</h2>
            <FieldsRenderer fields={s.fields} values={values} onChange={(n, v) => setValues((x) => ({ ...x, [n]: v }))} />
          </Card>
        ))}
      </div>
      <Button className="mt-6" onClick={save} disabled={saving}>Save changes</Button>
    </div>
  );
}
