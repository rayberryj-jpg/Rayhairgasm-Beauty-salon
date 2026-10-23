export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** Display order for the week, starting on Monday. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function formatPrice(price: number | string, currency = "GBP", from = false): string {
  const n = typeof price === "string" ? Number(price) : price;
  const formatted = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency || "GBP",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);
  return from ? `from ${formatted}` : formatted;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} hr ${m} min` : `${h} hr${h > 1 ? "s" : ""}`;
}

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.slice(0, 5).split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}

/** Digits-only WhatsApp number → wa.me link with an optional pre-filled message. */
export function whatsappLink(number: string, message?: string): string {
  const digits = (number || "").replace(/[^0-9]/g, "");
  if (!digits) return "";
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function telLink(phone: string): string {
  return `tel:${(phone || "").replace(/[^0-9+]/g, "")}`;
}

/** Local calendar date as YYYY-MM-DD (no timezone shift). */
export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** A promotion is shown only while active and within its date range. */
export function isPromotionLive(
  p: { is_active: boolean; starts_on: string | null; ends_on: string | null },
  today: string,
): boolean {
  if (!p.is_active) return false;
  if (p.starts_on && p.starts_on > today) return false;
  if (p.ends_on && p.ends_on < today) return false;
  return true;
}

export function formatLongDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
