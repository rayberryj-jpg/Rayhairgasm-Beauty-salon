import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Check, ChevronLeft, Clock, Loader2, MessageCircle, CalendarPlus, CalendarHeart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { siteContentQuery, useSiteContent, fullAddress } from "@/lib/content";
import { formatDuration, formatLongDate, formatPrice, formatTime, toDateKey, whatsappLink } from "@/lib/format";
import { buildIcs, customerSchema, isDayBookable, staffForService, type BookingResult } from "@/lib/booking";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Eyebrow, pillStyles } from "@/components/site/Primitives";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ service: z.string().optional() });

export const Route = createFileRoute("/booking")({
  validateSearch: (s) => searchSchema.parse(s),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({
    meta: [
      { title: "Book an Appointment — Maison Aurélie" },
      { name: "description", content: "Choose your service, specialist, date and time and book your beauty appointment online, or book via WhatsApp." },
      { property: "og:title", content: "Book an Appointment — Maison Aurélie" },
      { property: "og:description", content: "Real-time availability for hair, nails, skin, lashes and bridal appointments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookingPage,
});

type Step = "service" | "staff" | "time" | "details" | "done";

function BookingPage() {
  const { settings } = useSiteContent();
  return (
    <SiteLayout>
      <section className="border-b border-border bg-sand/50">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
          <Eyebrow>Appointments</Eyebrow>
          <h1 className="mt-4 text-5xl md:text-6xl">Book your visit</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            {settings.booking_enabled
              ? "Choose a service and a time that suits you. You'll receive a booking reference straight away."
              : "Online booking is paused at the moment — message us on WhatsApp and we'll find you a time."}
          </p>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:px-10 md:py-16 lg:grid-cols-12">
        <div className="lg:col-span-8">{settings.booking_enabled ? <BookingFlow /> : <WhatsAppBooking full />}</div>
        <aside className="space-y-6 lg:col-span-4">
          {settings.booking_enabled && <WhatsAppBooking />}
          {settings.booking_policy && (
            <div className="border border-border p-6">
              <p className="eyebrow">Good to know</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{settings.booking_policy}</p>
            </div>
          )}
        </aside>
      </div>
    </SiteLayout>
  );
}

function BookingFlow() {
  const { services, categories, staff, hours, closures, settings, media } = useSiteContent();
  const search = Route.useSearch();
  const [serviceId, setServiceId] = useState<string | null>(
    search.service && services.some((s) => s.id === search.service) ? search.service : null,
  );
  const [staffId, setStaffId] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(serviceId ? "staff" : "service");
  const [result, setResult] = useState<BookingResult | null>(null);

  const service = services.find((s) => s.id === serviceId) ?? null;
  const bookableStaff = staff.filter((m) => m.is_bookable);
  const eligible = service ? staffForService(staff, service.category_id) : [];
  const usesStaff = bookableStaff.length > 0;

  // Skip the specialist step when there is no choice to make.
  useEffect(() => {
    if (step === "staff" && service && (!usesStaff || eligible.length <= 1)) {
      setStaffId(eligible.length === 1 ? eligible[0].id : null);
      setStep("time");
    }
  }, [step, service, usesStaff, eligible]);

  const dateKey = date ? toDateKey(date) : null;
  const slots = useQuery({
    queryKey: ["slots", serviceId, staffId, dateKey],
    enabled: !!serviceId && !!dateKey && step === "time",
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_available_slots", {
        _service_id: serviceId!,
        _date: dateKey!,
        ...(staffId ? { _staff_id: staffId } : {}),
      });
      if (error) throw error;
      return (data ?? []).map((r) => r.slot_time);
    },
  });

  const openWeekdays = hours.filter((h) => h.is_open).map((h) => h.weekday);
  const staffWeekdays = useMemo(() => {
    if (!usesStaff || !service) return null;
    const pool = staffId ? eligible.filter((m) => m.id === staffId) : eligible;
    return Array.from(new Set(pool.flatMap((m) => m.working_days)));
  }, [usesStaff, service, staffId, eligible]);

  const today = new Date();
  const lastDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + settings.booking_window_days);
  const dayDisabled = (d: Date) =>
    !isDayBookable({
      date: d,
      today,
      windowDays: settings.booking_window_days,
      openWeekdays,
      closedDates: closures.map((c) => c.closed_on),
      staffWeekdays,
    });

  if (step === "done" && result) {
    return <Confirmation result={result} onReset={() => { setResult(null); setServiceId(null); setDate(undefined); setTime(null); setStaffId(null); setStep("service"); }} />;
  }

  const steps: { key: Step; label: string }[] = [
    { key: "service", label: "Service" },
    ...(usesStaff ? [{ key: "staff" as Step, label: "Specialist" }] : []),
    { key: "time", label: "Date & time" },
    { key: "details", label: "Your details" },
  ];
  const currentIdx = steps.findIndex((s) => s.key === step);

  return (
    <div>
      <ol className="mb-10 flex flex-wrap gap-x-6 gap-y-3" aria-label="Booking progress">
        {steps.map((s, i) => (
          <li key={s.key} className={cn("flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.2em]", i <= currentIdx ? "text-foreground" : "text-muted-foreground")}>
            <span className={cn("flex h-7 w-7 items-center justify-center rounded-full border text-xs", i < currentIdx ? "border-rose bg-rose text-ink" : i === currentIdx ? "border-foreground" : "border-border")}>
              {i < currentIdx ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            {s.label}
          </li>
        ))}
      </ol>

      {service && step !== "service" && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-5">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.22em] text-rose">Your selection</p>
            <p className="mt-1 font-display text-2xl">{service.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatDuration(service.duration_minutes)} · {formatPrice(service.price, settings.currency, service.price_from)}
              {staffId && ` · with ${staff.find((m) => m.id === staffId)?.name}`}
              {dateKey && time && ` · ${formatLongDate(dateKey)} at ${formatTime(time)}`}
            </p>
          </div>
          <button onClick={() => setStep("service")} className="text-xs uppercase tracking-[0.2em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Change
          </button>
        </div>
      )}

      {step === "service" && (
        <div className="space-y-10">
          {categories.map((c) => {
            const items = services.filter((s) => s.category_id === c.id);
            if (!items.length) return null;
            return (
              <fieldset key={c.id}>
                <legend className="font-display text-3xl">{c.name}</legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {items.map((s) => {
                    const img = media(s.image_url);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => { setServiceId(s.id); setStaffId(null); setDate(undefined); setTime(null); setStep(usesStaff ? "staff" : "time"); }}
                        className={cn("flex gap-4 border bg-card p-4 text-left transition-all hover:border-foreground hover:shadow-soft", serviceId === s.id ? "border-foreground" : "border-border")}
                      >
                        {img && <img src={img} alt="" loading="lazy" className="h-20 w-16 shrink-0 object-cover" />}
                        <span className="flex-1">
                          <span className="block font-display text-xl leading-tight">{s.name}</span>
                          <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" /> {formatDuration(s.duration_minutes)}
                          </span>
                          <span className="mt-2 block text-sm">{formatPrice(s.price, settings.currency, s.price_from)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>
      )}

      {step === "staff" && service && eligible.length > 1 && (
        <div>
          <h2 className="text-3xl">Choose your specialist</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <StaffOption active={staffId === null} onClick={() => { setStaffId(null); setDate(undefined); setTime(null); setStep("time"); }} name="No preference" role="First available specialist" />
            {eligible.map((m) => (
              <StaffOption key={m.id} active={staffId === m.id} img={media(m.photo_url)} name={m.name} role={m.role}
                onClick={() => { setStaffId(m.id); setDate(undefined); setTime(null); setStep("time"); }} />
            ))}
          </div>
          <BackButton onClick={() => setStep("service")} />
        </div>
      )}

      {step === "time" && service && (
        <div>
          <h2 className="text-3xl">Pick a date & time</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-[auto_1fr]">
            <div className="w-fit border border-border bg-card">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => { setDate(d); setTime(null); }}
                disabled={dayDisabled}
                startMonth={today}
                endMonth={lastDay}
                weekStartsOn={1}
                className="bg-transparent [--cell-size:2.6rem]"
              />
            </div>
            <div>
              {!date && <p className="text-sm text-muted-foreground">Select a day to see available times. Greyed-out days are closed or fully booked.</p>}
              {date && (
                <>
                  <p className="text-sm font-medium">{formatLongDate(dateKey!)}</p>
                  {slots.isLoading && <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Checking availability…</p>}
                  {slots.isError && <p className="mt-4 text-sm text-destructive">We couldn't load times. Please try again.</p>}
                  {slots.data && slots.data.length === 0 && (
                    <p className="mt-4 text-sm text-muted-foreground">No times left on this day. Please try another date.</p>
                  )}
                  {slots.data && slots.data.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {slots.data.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTime(t)}
                          className={cn("border py-2.5 text-sm transition-colors", time === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground")}
                        >
                          {formatTime(t)}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button disabled={!time} onClick={() => setStep("details")} className={cn(pillStyles.solid, "disabled:pointer-events-none disabled:opacity-40")}>
              Continue
            </button>
            <BackButton inline onClick={() => setStep(usesStaff && eligible.length > 1 ? "staff" : "service")} />
          </div>
        </div>
      )}

      {step === "details" && service && dateKey && time && (
        <DetailsForm
          serviceId={service.id}
          staffId={staffId}
          dateKey={dateKey}
          time={time}
          onBack={() => setStep("time")}
          onSlotTaken={() => { setTime(null); slots.refetch(); setStep("time"); }}
          onDone={(r) => { setResult(r); setStep("done"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        />
      )}
    </div>
  );
}

function StaffOption({ active, onClick, name, role, img }: { active: boolean; onClick: () => void; name: string; role: string; img?: string }) {
  return (
    <button type="button" onClick={onClick} className={cn("flex items-center gap-4 border bg-card p-4 text-left transition-all hover:border-foreground", active ? "border-foreground" : "border-border")}>
      {img ? <img src={img} alt="" className="h-16 w-16 rounded-full object-cover" /> : (
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-rose"><CalendarHeart className="h-5 w-5" /></span>
      )}
      <span>
        <span className="block font-display text-xl">{name}</span>
        <span className="text-xs text-muted-foreground">{role}</span>
      </span>
    </button>
  );
}

function BackButton({ onClick, inline }: { onClick: () => void; inline?: boolean }) {
  return (
    <button onClick={onClick} className={cn("inline-flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground", !inline && "mt-8")}>
      <ChevronLeft className="h-4 w-4" /> Back
    </button>
  );
}

function DetailsForm({ serviceId, staffId, dateKey, time, onBack, onDone, onSlotTaken }: {
  serviceId: string; staffId: string | null; dateKey: string; time: string;
  onBack: () => void; onDone: (r: BookingResult) => void; onSlotTaken: () => void;
}) {
  const { settings } = useSiteContent();
  const [values, setValues] = useState({ name: "", phone: "", email: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const parsed = customerSchema(settings.require_email).safeParse(values);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const { data, error } = await supabase.rpc("create_booking", {
      _service_id: serviceId,
      _date: dateKey,
      _time: time,
      _staff_id: staffId as string,
      _name: parsed.data.name,
      _phone: parsed.data.phone,
      _email: parsed.data.email as string,
      _notes: parsed.data.notes,
    });
    setSubmitting(false);
    if (error) {
      const msg = error.message || "Something went wrong. Please try again.";
      if (/no longer available|overlaps/i.test(msg)) {
        onSlotTaken();
      }
      setServerError(msg);
      return;
    }
    onDone(data as unknown as BookingResult);
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-xl">
      <h2 className="text-3xl">Your details</h2>
      <div className="mt-6 grid gap-5">
        <Field label="Full name" error={errors.name}>
          <Input value={values.name} onChange={set("name")} autoComplete="name" maxLength={100} aria-invalid={!!errors.name} />
        </Field>
        <Field label="Phone number" error={errors.phone}>
          <Input value={values.phone} onChange={set("phone")} type="tel" autoComplete="tel" maxLength={20} aria-invalid={!!errors.phone} />
        </Field>
        <Field label={settings.require_email ? "Email" : "Email (optional)"} error={errors.email}>
          <Input value={values.email} onChange={set("email")} type="email" autoComplete="email" maxLength={255} aria-invalid={!!errors.email} />
        </Field>
        <Field label="Anything we should know? (optional)" error={errors.notes}>
          <Textarea value={values.notes} onChange={set("notes")} maxLength={500} rows={4} placeholder="E.g. hair length, inspiration, allergies or access needs" />
        </Field>
      </div>
      {serverError && <p role="alert" className="mt-5 border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">{serverError}</p>}
      <p className="mt-5 text-xs text-muted-foreground">No payment is taken online. Your details are only used to manage your appointment.</p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={submitting} className={cn(pillStyles.solid, "disabled:opacity-60")}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />} Confirm booking
        </button>
        <BackButton inline onClick={onBack} />
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Confirmation({ result, onReset }: { result: BookingResult; onReset: () => void }) {
  const { settings } = useSiteContent();
  const start = new Date(result.starts_at);
  const when = start.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: settings.timezone || undefined });
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.salon_name}, I've just booked ${result.service_name} on ${when} (ref ${result.reference}).`);
  const downloadIcs = () => {
    const blob = new Blob([buildIcs(result, settings.salon_name, fullAddress(settings))], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `appointment-${result.reference}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="border border-border bg-card p-8 md:p-12" role="status">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-rose text-ink"><Check className="h-6 w-6" /></span>
      <h2 className="mt-6 text-4xl md:text-5xl">Your appointment is booked</h2>
      <p className="mt-3 text-muted-foreground">
        Your time is reserved in our diary. We'll be in touch on the number you gave us if anything needs confirming.
      </p>
      <dl className="mt-8 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
        <Detail label="Reference" value={result.reference} />
        <Detail label="Service" value={result.service_name} />
        <Detail label="When" value={when} />
        {result.staff_name && <Detail label="Specialist" value={result.staff_name} />}
        <Detail label="Duration" value={formatDuration(result.duration_minutes)} />
        <Detail label="Price" value={formatPrice(result.price, settings.currency)} />
      </dl>
      <div className="mt-10 flex flex-wrap gap-3">
        <button onClick={downloadIcs} className={pillStyles.solid}><CalendarPlus className="h-4 w-4" /> Add to calendar</button>
        {wa && <a href={wa} target="_blank" rel="noreferrer" className={pillStyles.outline}><MessageCircle className="h-4 w-4" /> Message us</a>}
      </div>
      <div className="mt-8 flex gap-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
        <button onClick={onReset} className="hover:text-foreground">Book another</button>
        <Link to="/" className="hover:text-foreground">Back to home</Link>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-display text-xl">{value}</dd>
    </div>
  );
}

function WhatsAppBooking({ full }: { full?: boolean }) {
  const { settings, services } = useSiteContent();
  const [service, setService] = useState("");
  const [when, setWhen] = useState("");
  const [name, setName] = useState("");
  if (!settings.whatsapp) {
    return full ? (
      <p className="text-muted-foreground">Please call us on {settings.phone || "the number in our contact page"} to book.</p>
    ) : null;
  }
  const message = [
    `Hello ${settings.salon_name}, I'd like to book an appointment.`,
    service && `Service: ${service}`,
    when && `Preferred date/time: ${when}`,
    name && `Name: ${name}`,
  ].filter(Boolean).join("\n");
  const href = whatsappLink(settings.whatsapp, message);

  if (!full) {
    return (
      <div className="bg-ink p-6 text-ink-foreground">
        <p className="eyebrow">Prefer to chat?</p>
        <p className="mt-3 font-display text-2xl">Book via WhatsApp</p>
        <p className="mt-2 text-sm text-ink-muted">Message us your preferred service and time and we'll reply to confirm.</p>
        <a href={href} target="_blank" rel="noreferrer" className={cn(pillStyles.rose, "mt-5 w-full")}>
          <MessageCircle className="h-4 w-4" /> Open WhatsApp
        </a>
      </div>
    );
  }
  return (
    <div className="max-w-xl border border-border bg-card p-8">
      <h2 className="text-3xl">Book via WhatsApp</h2>
      <p className="mt-2 text-sm text-muted-foreground">Fill in what you can and we'll open WhatsApp with your message ready to send.</p>
      <div className="mt-6 grid gap-4">
        <div className="grid gap-2">
          <Label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Service</Label>
          <select value={service} onChange={(e) => setService(e.target.value)} className="h-10 border border-input bg-background px-3 text-sm">
            <option value="">Not sure yet</option>
            {services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
        </div>
        <div className="grid gap-2">
          <Label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Preferred date & time</Label>
          <Input value={when} onChange={(e) => setWhen(e.target.value.slice(0, 80))} placeholder="e.g. Saturday morning" />
        </div>
        <div className="grid gap-2">
          <Label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Your name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} />
        </div>
      </div>
      <a href={href} target="_blank" rel="noreferrer" className={cn(pillStyles.solid, "mt-6")}>
        <MessageCircle className="h-4 w-4" /> Send on WhatsApp
      </a>
    </div>
  );
}
