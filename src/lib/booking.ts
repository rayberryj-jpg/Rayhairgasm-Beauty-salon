import { z } from "zod";

export type StaffLike = {
  id: string;
  is_bookable: boolean;
  working_days: number[];
  category_ids: string[];
};

/** Staff who can perform a service: bookable and either unrestricted or assigned to its category. */
export function staffForService<T extends StaffLike>(staff: T[], categoryId: string | null): T[] {
  return staff.filter(
    (m) => m.is_bookable && (m.category_ids.length === 0 || (!!categoryId && m.category_ids.includes(categoryId))),
  );
}

export type DayRuleInput = {
  date: Date;
  today: Date;
  windowDays: number;
  openWeekdays: number[];
  closedDates: string[];
  /** Working weekdays of the chosen staff (or union for "any"); null = no staff restriction. */
  staffWeekdays: number[] | null;
};

/** Whether a calendar day can be offered for booking at all (before checking slot times). */
export function isDayBookable({ date, today, windowDays, openWeekdays, closedDates, staffWeekdays }: DayRuleInput) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.round((d.getTime() - t.getTime()) / 86_400_000);
  if (diff < 0 || diff > windowDays) return false;
  const dow = d.getDay();
  if (!openWeekdays.includes(dow)) return false;
  if (staffWeekdays && !staffWeekdays.includes(dow)) return false;
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return !closedDates.includes(key);
}

export const customerSchema = (requireEmail: boolean) =>
  z.object({
    name: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long"),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{7,20}$/, "Please enter a valid phone number"),
    email: requireEmail
      ? z.string().trim().email("Please enter a valid email").max(255)
      : z.union([z.literal(""), z.string().trim().email("Please enter a valid email").max(255)]),
    notes: z.string().trim().max(500, "Please keep notes under 500 characters"),
  });

export type BookingResult = {
  id: string;
  reference: string;
  starts_at: string;
  service_name: string;
  staff_name: string | null;
  status: string;
  duration_minutes: number;
  price: number;
};

/** Build a downloadable calendar invite for a confirmed booking. */
export function buildIcs(b: BookingResult, salonName: string, address: string): string {
  const start = new Date(b.starts_at);
  const end = new Date(start.getTime() + b.duration_minutes * 60_000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Salon//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${b.id}`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(`${b.service_name} at ${salonName}`)}`,
    `LOCATION:${esc(address)}`,
    `DESCRIPTION:${esc(`Booking reference ${b.reference}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
