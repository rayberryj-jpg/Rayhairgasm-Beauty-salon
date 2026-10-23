import { createFileRoute } from "@tanstack/react-router";
import { useAdminRows } from "@/lib/admin";
import { SimpleList } from "@/components/admin/SimpleList";
import { Pill } from "@/components/admin/AdminUi";
import { formatDuration, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/services")({ component: ServicesAdmin });

function ServicesAdmin() {
  const cats = useAdminRows("service_categories");
  const options = [{ value: "", label: "No category" }, ...(cats.data ?? []).map((c) => ({ value: c.id, label: c.name }))];
  return (
    <div className="space-y-16">
      <SimpleList
        table="services"
        title="Services & prices"
        description="Add, edit, reorder or hide services. Changes appear on the website straight away."
        noun="service"
        imageKey="image_url"
        defaults={{ name: "", category_id: cats.data?.[0]?.id ?? "", description: "", price: 0, price_from: false, duration_minutes: 60, image_url: "", is_featured: false, is_active: true }}
        fields={[
          { name: "name", label: "Service name", type: "text", required: true, max: 120 },
          { name: "category_id", label: "Category", type: "select", options },
          { name: "description", label: "Short description", type: "textarea", rows: 3, max: 400 },
          { name: "price", label: "Price", type: "number", min: 0, step: 0.5 },
          { name: "price_from", label: "Show as “from” price", type: "switch" },
          { name: "duration_minutes", label: "Duration (minutes)", type: "number", min: 5, max: 720, step: 5, help: "Used to block out the diary when booked." },
          { name: "image_url", label: "Photo", type: "image", folder: "services" },
          { name: "is_featured", label: "Feature on homepage", type: "switch" },
          { name: "is_active", label: "Visible & bookable", type: "switch" },
        ]}
        prepare={(v) => ({ ...v, category_id: v.category_id || null })}
        itemTitle={(r) => r.name as string}
        itemSubtitle={(r) => `${options.find((o) => o.value === r.category_id)?.label ?? ""} · ${formatPrice(r.price as number, "GBP", r.price_from as boolean)} · ${formatDuration(r.duration_minutes as number)}`}
        badge={(r) => (!r.is_active ? <Pill tone="muted">Hidden</Pill> : r.is_featured ? <Pill tone="rose">Featured</Pill> : null)}
      />
      <SimpleList
        table="service_categories"
        title="Categories"
        description="Groups shown on the services page. Remove any you don't offer."
        noun="category"
        imageKey="image_url"
        defaults={{ name: "", description: "", image_url: "" }}
        fields={[
          { name: "name", label: "Name", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea", rows: 2 },
          { name: "image_url", label: "Photo", type: "image", folder: "categories" },
        ]}
        itemTitle={(r) => r.name as string}
        itemSubtitle={(r) => r.description as string}
      />
    </div>
  );
}
