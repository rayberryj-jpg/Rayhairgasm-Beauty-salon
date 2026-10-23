import { createFileRoute } from "@tanstack/react-router";
import { SimpleList } from "@/components/admin/SimpleList";
import { Pill } from "@/components/admin/AdminUi";
import { isPromotionLive, toDateKey } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/promotions")({ component: PromotionsAdmin });

function PromotionsAdmin() {
  const today = toDateKey(new Date());
  return (
    <SimpleList
      table="promotions"
      title="Promotions & packages"
      description="Offers show on the website only while switched on and within their dates. Expired offers hide automatically."
      noun="promotion"
      defaults={{ title: "", badge: "", description: "", terms: "", starts_on: null, ends_on: null, is_active: true }}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "badge", label: "Label (e.g. Seasonal, New clients)", type: "text" },
        { name: "description", label: "Description", type: "textarea", rows: 3 },
        { name: "terms", label: "Terms", type: "textarea", rows: 2 },
        { name: "starts_on", label: "Starts", type: "date" },
        { name: "ends_on", label: "Ends", type: "date", help: "Leave empty for an ongoing offer." },
        { name: "is_active", label: "Switched on", type: "switch" },
      ]}
      itemTitle={(r) => r.title as string}
      itemSubtitle={(r) => [r.starts_on && `from ${r.starts_on}`, r.ends_on && `until ${r.ends_on}`].filter(Boolean).join(" ") || "Ongoing"}
      badge={(r) => {
        const p = r as unknown as { is_active: boolean; starts_on: string | null; ends_on: string | null };
        if (isPromotionLive(p, today)) return <Pill tone="success">Live</Pill>;
        if (!p.is_active) return <Pill>Off</Pill>;
        if (p.ends_on && p.ends_on < today) return <Pill tone="danger">Expired</Pill>;
        return <Pill tone="warning">Scheduled</Pill>;
      }}
    />
  );
}
