import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { db, deleteRow, useAdminRows, useInvalidate, type Row } from "@/lib/admin";
import { AdminHeader, Card, ConfirmDelete } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { WEEKDAYS, WEEK_ORDER } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/hours")({ component: HoursAdmin });

function HoursAdmin() {
  const hours = useAdminRows("opening_hours", "weekday");
  const closures = useAdminRows("closures", "closed_on");
  const invalidate = useInvalidate();
  const [draft, setDraft] = useState<Row<"opening_hours">[]>([]);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  useEffect(() => { if (hours.data) setDraft(hours.data); }, [hours.data]);

  async function saveHours() {
    for (const h of draft) {
      if (h.is_open && h.close_time <= h.open_time) return toast.error(`${WEEKDAYS[h.weekday]}: closing time must be after opening time`);
    }
    const { error } = await db.from("opening_hours").upsert(draft);
    if (error) return toast.error(error.message);
    toast.success("Opening hours saved");
    invalidate("opening_hours");
  }
  async function addClosure() {
    if (!date) return;
    const { error } = await db.from("closures").insert({ closed_on: date, reason });
    if (error) return toast.error(error.message);
    setDate(""); setReason("");
    invalidate("closures");
  }
  const update = (weekday: number, patch: Partial<Row<"opening_hours">>) =>
    setDraft((d) => d.map((h) => (h.weekday === weekday ? { ...h, ...patch } : h)));

  return (
    <div>
      <AdminHeader title="Opening hours" description="Online booking only offers times inside these hours." />
      <Card>
        <div className="divide-y divide-border">
          {WEEK_ORDER.map((d) => {
            const h = draft.find((x) => x.weekday === d);
            if (!h) return null;
            return (
              <div key={d} className="flex flex-wrap items-center gap-4 py-3">
                <span className="w-28 font-medium">{WEEKDAYS[d]}</span>
                <Switch checked={h.is_open} onCheckedChange={(c) => update(d, { is_open: c })} aria-label={`${WEEKDAYS[d]} open`} />
                {h.is_open ? (
                  <div className="flex items-center gap-2">
                    <Input type="time" className="w-32" value={h.open_time.slice(0, 5)} onChange={(e) => update(d, { open_time: e.target.value })} />
                    <span>–</span>
                    <Input type="time" className="w-32" value={h.close_time.slice(0, 5)} onChange={(e) => update(d, { close_time: e.target.value })} />
                  </div>
                ) : <span className="text-sm text-muted-foreground">Closed</span>}
              </div>
            );
          })}
        </div>
        <Button className="mt-4" onClick={saveHours}>Save hours</Button>
      </Card>
      <Card className="mt-8">
        <h2 className="text-2xl">Holidays & closures</h2>
        <p className="text-sm text-muted-foreground">No bookings can be made on these dates.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Input type="date" className="w-44" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input placeholder="Reason (optional)" className="w-64" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={120} />
          <Button onClick={addClosure} disabled={!date}>Add closure</Button>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {(closures.data ?? []).map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2 text-sm">
              <span>{c.closed_on}{c.reason && ` — ${c.reason}`}</span>
              <ConfirmDelete what="closure" onConfirm={async () => { await deleteRow("closures", c.id); invalidate("closures"); }} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
