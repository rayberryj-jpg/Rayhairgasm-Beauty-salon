import { createFileRoute } from "@tanstack/react-router";
import { useAdminRows } from "@/lib/admin";
import { SimpleList } from "@/components/admin/SimpleList";
import { Pill } from "@/components/admin/AdminUi";
import { WEEKDAYS, WEEK_ORDER } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/team")({ component: TeamAdmin });

function TeamAdmin() {
  const cats = useAdminRows("service_categories");
  return (
    <SimpleList
      table="staff"
      title="Team"
      description="Staff profiles, which days they work and which services they take bookings for."
      noun="team member"
      imageKey="photo_url"
      defaults={{ name: "", role: "", bio: "", photo_url: "", working_days: [2, 3, 4, 5, 6], category_ids: [], is_bookable: true, is_active: true }}
      fields={[
        { name: "name", label: "Name", type: "text", required: true },
        { name: "role", label: "Role / title", type: "text" },
        { name: "bio", label: "Short bio", type: "textarea", rows: 3 },
        { name: "photo_url", label: "Photo", type: "image", folder: "team" },
        { name: "working_days", label: "Working days", type: "checkboxes", options: WEEK_ORDER.map((d) => ({ value: d, label: WEEKDAYS[d].slice(0, 3) })), help: "They're available during salon opening hours on these days." },
        { name: "category_ids", label: "Services they perform", type: "checkboxes", options: (cats.data ?? []).map((c) => ({ value: c.id, label: c.name })), help: "Leave all unticked if they can do every service." },
        { name: "is_bookable", label: "Clients can book with them", type: "switch" },
        { name: "is_active", label: "Show on website", type: "switch" },
      ]}
      itemTitle={(r) => r.name as string}
      itemSubtitle={(r) => `${r.role} · ${(r.working_days as number[]).map((d) => WEEKDAYS[d].slice(0, 3)).join(", ")}`}
      badge={(r) => (!r.is_active ? <Pill>Hidden</Pill> : !r.is_bookable ? <Pill>Not bookable</Pill> : null)}
    />
  );
}
