import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Phone, Mail, Loader2 } from "lucide-react";
import { db, useAdminRows, useInvalidate, type Row } from "@/lib/admin";
import { AdminHeader, Card, Pill } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { telLink } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/appointments")({ component: AppointmentsAdmin });

const FILTERS = ["upcoming", "pending", "past", "cancelled"] as const;
type Appt = Row<"appointments">;
const tone = (s: string) => (s === "confirmed" || s === "completed" ? "success" : s === "pending" ? "warning" : s === "cancelled" || s === "no_show" ? "danger" : "muted") as "success";

function AppointmentsAdmin() {
  const appts = useAdminRows("appointments", "starts_at");
  const staff = useAdminRows("staff");
  const settings = useAdminRows("site_settings", "id");
  const invalidate = useInvalidate();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("upcoming");
  const [editing, setEditing] = useState<Appt | null>(null);
  const tz = settings.data?.[0]?.timezone || undefined;
  const now = Date.now();
  const rows = (appts.data ?? []).filter((a) => {
    const future = new Date(a.ends_at).getTime() >= now;
    if (filter === "upcoming") return future && ["pending", "confirmed"].includes(a.status);
    if (filter === "pending") return a.status === "pending";
    if (filter === "past") return !future && a.status !== "cancelled";
    return a.status === "cancelled";
  });
  if (filter === "past" || filter === "cancelled") rows.reverse();

  async function setStatus(a: Appt, status: string) {
    const { error } = await db.from("appointments").update({ status }).eq("id", a.id);
    if (error) return toast.error(error.message);
    toast.success(`Marked ${status.replace("_", " ")}`);
    invalidate("appointments");
  }

  return (
    <div>
      <AdminHeader title="Appointments" description="Confirm, reschedule or cancel bookings." actions={<Button asChild variant="outline"><Link to="/booking">Add a booking</Link></Button>} />
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full border px-4 py-1.5 text-sm capitalize", filter === f ? "border-foreground bg-foreground text-background" : "border-border")}>{f}</button>
        ))}
      </div>
      {appts.isLoading && <Loader2 className="h-5 w-5 animate-spin" />}
      <div className="grid gap-3">
        {rows.map((a) => (
          <Card key={a.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl">{new Date(a.starts_at).toLocaleString("en-GB", { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
                <p className="text-sm text-muted-foreground">{a.service_name} · {a.duration_minutes} min{a.staff_id && ` · ${staff.data?.find((s) => s.id === a.staff_id)?.name ?? ""}`} · Ref {a.reference}</p>
              </div>
              <Pill tone={tone(a.status)}>{a.status.replace("_", " ")}</Pill>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              <span className="font-medium">{a.customer_name}</span>
              <a href={telLink(a.customer_phone)} className="flex items-center gap-1 hover:underline"><Phone className="h-3.5 w-3.5" />{a.customer_phone}</a>
              {a.customer_email && <a href={`mailto:${a.customer_email}`} className="flex items-center gap-1 hover:underline"><Mail className="h-3.5 w-3.5" />{a.customer_email}</a>}
            </div>
            {a.notes && <p className="mt-2 rounded-md bg-muted p-2 text-sm">“{a.notes}”</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {a.status === "pending" && <Button size="sm" onClick={() => setStatus(a, "confirmed")}>Confirm</Button>}
              {["pending", "confirmed"].includes(a.status) && <Button size="sm" variant="outline" onClick={() => setEditing(a)}>Reschedule</Button>}
              {a.status === "confirmed" && <Button size="sm" variant="outline" onClick={() => setStatus(a, "completed")}>Completed</Button>}
              {a.status === "confirmed" && <Button size="sm" variant="ghost" onClick={() => setStatus(a, "no_show")}>No-show</Button>}
              {["pending", "confirmed"].includes(a.status) && <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setStatus(a, "cancelled")}>Cancel</Button>}
              {a.status === "cancelled" && <Button size="sm" variant="outline" onClick={() => setStatus(a, "pending")}>Restore</Button>}
            </div>
          </Card>
        ))}
        {!appts.isLoading && !rows.length && <p className="text-sm text-muted-foreground">Nothing here.</p>}
      </div>
      {editing && <Reschedule appt={editing} tz={tz} staff={staff.data ?? []} onClose={() => setEditing(null)} onDone={() => invalidate("appointments")} />}
    </div>
  );
}

function Reschedule({ appt, tz, staff, onClose, onDone }: { appt: Appt; tz?: string; staff: Row<"staff">[]; onClose: () => void; onDone: () => void }) {
  const d = new Date(appt.starts_at);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const [date, setDate] = useState(`${get("year")}-${get("month")}-${get("day")}`);
  const [time, setTime] = useState(`${get("hour")}:${get("minute")}`);
  const [staffId, setStaffId] = useState(appt.staff_id ?? "");
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    const { error } = await db.rpc("reschedule_appointment", { _id: appt.id, _date: date, _time: time, _staff_id: staffId || null });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Rescheduled");
    onDone();
    onClose();
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-display text-2xl">Reschedule {appt.customer_name}</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5"><Label>Date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="grid gap-1.5"><Label>Time</Label><Input type="time" step={300} value={time} onChange={(e) => setTime(e.target.value)} /></div>
          {staff.length > 0 && (
            <div className="grid gap-1.5"><Label>Specialist</Label>
              <select value={staffId} onChange={(e) => setStaffId(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Unassigned</option>
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <p className="text-xs text-muted-foreground">Overlapping bookings for the same specialist are blocked automatically.</p>
        </div>
        <DialogFooter><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save} disabled={busy}>Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
