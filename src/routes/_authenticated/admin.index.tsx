import { createFileRoute, Link } from "@tanstack/react-router";
import { useAdminRows } from "@/lib/admin";
import { AdminHeader, Card, Pill } from "@/components/admin/AdminUi";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Overview });

function Overview() {
  const appts = useAdminRows("appointments", "starts_at");
  const settings = useAdminRows("site_settings", "id");
  const testimonials = useAdminRows("testimonials");
  const tz = settings.data?.[0]?.timezone || undefined;
  const now = Date.now();
  const rows = appts.data ?? [];
  const upcoming = rows.filter((a) => new Date(a.starts_at).getTime() >= now && ["pending", "confirmed"].includes(a.status));
  const pending = upcoming.filter((a) => a.status === "pending");
  const todayKey = new Date().toLocaleDateString("en-GB", { timeZone: tz });
  const today = upcoming.filter((a) => new Date(a.starts_at).toLocaleDateString("en-GB", { timeZone: tz }) === todayKey);
  const s = settings.data?.[0];
  const checklist = [
    { done: !!s && !s.email.endsWith(".example"), label: "Replace the sample contact details", to: "/admin/settings" },
    { done: !!s?.google_reviews_url, label: "Add your Google reviews link", to: "/admin/settings" },
    { done: (testimonials.data?.length ?? 0) > 0, label: "Add genuine client testimonials", to: "/admin/testimonials" },
  ] as const;

  return (
    <div>
      <AdminHeader title="Overview" description="Your salon at a glance." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Today" value={today.length} />
        <Stat label="Awaiting confirmation" value={pending.length} />
        <Stat label="Upcoming" value={upcoming.length} />
      </div>
      <Card className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">Next appointments</h2>
          <Link to="/admin/appointments" className="text-sm text-muted-foreground hover:text-foreground">See all</Link>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {upcoming.slice(0, 8).map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <span className="font-medium">{new Date(a.starts_at).toLocaleString("en-GB", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              <span className="flex-1 px-4">{a.customer_name} · {a.service_name}</span>
              <Pill tone={a.status === "pending" ? "warning" : "success"}>{a.status}</Pill>
            </li>
          ))}
          {!upcoming.length && <li className="py-6 text-sm text-muted-foreground">No upcoming appointments yet.</li>}
        </ul>
      </Card>
      <Card className="mt-6">
        <h2 className="text-2xl">Getting set up</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {checklist.map((c) => (
            <li key={c.label} className="flex items-center gap-3">
              <Pill tone={c.done ? "success" : "rose"}>{c.done ? "Done" : "To do"}</Pill>
              <Link to={c.to} className="hover:underline">{c.label}</Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-5xl">{value}</p>
    </Card>
  );
}
