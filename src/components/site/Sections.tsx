import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Phone, Mail, MessageCircle, Star, X, ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useSiteContent, fullAddress, type SiteContent } from "@/lib/content";
import { formatPrice, formatDuration, formatTime, telLink, whatsappLink, WEEK_ORDER, WEEKDAYS } from "@/lib/format";
import { Eyebrow, pillStyles } from "./Primitives";
import { Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

export function OpeningHoursList({ className }: { className?: string }) {
  const { hours, closures } = useSiteContent();
  const byDay = new Map(hours.map((h) => [h.weekday, h]));
  const todayDow = new Date().getDay();
  return (
    <div className={className}>
      <ul className="divide-y divide-border">
        {WEEK_ORDER.map((d) => {
          const h = byDay.get(d);
          return (
            <li key={d} className={cn("flex justify-between py-2.5 text-sm", d === todayDow && "font-medium text-foreground")}>
              <span>{WEEKDAYS[d]}{d === todayDow && <span className="ml-2 text-xs text-rose">Today</span>}</span>
              <span className={cn(!h?.is_open && "text-muted-foreground")}>
                {h?.is_open ? `${formatTime(h.open_time)} – ${formatTime(h.close_time)}` : "Closed"}
              </span>
            </li>
          );
        })}
      </ul>
      {closures.length > 0 && (
        <div className="mt-4 rounded-md bg-rose-soft/60 p-3 text-xs text-foreground/80">
          <p className="font-medium">Upcoming closures</p>
          <ul className="mt-1 space-y-0.5">
            {closures.slice(0, 4).map((c) => (
              <li key={c.closed_on}>
                {new Date(c.closed_on + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
                {c.reason && ` — ${c.reason}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function ContactList({ className }: { className?: string }) {
  const { settings } = useSiteContent();
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.salon_name}, I have a question.`);
  const rows = [
    settings.phone && { icon: Phone, label: "Telephone", value: settings.phone, href: telLink(settings.phone) },
    wa && { icon: MessageCircle, label: "WhatsApp", value: "Message us on WhatsApp", href: wa, external: true },
    settings.email && { icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    fullAddress(settings) && {
      icon: MapPin,
      label: "Address",
      value: fullAddress(settings),
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.map_query || fullAddress(settings))}`,
      external: true,
    },
  ].filter(Boolean) as { icon: typeof Phone; label: string; value: string; href: string; external?: boolean }[];
  return (
    <ul className={cn("space-y-5", className)}>
      {rows.map(({ icon: Icon, label, value, href, external }) => (
        <li key={label}>
          <a
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noreferrer" : undefined}
            className="group flex items-start gap-4"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rose/40 text-rose transition-colors group-hover:bg-rose group-hover:text-ink">
              <Icon className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground">{label}</span>
              <span className="mt-0.5 block break-words text-base group-hover:text-rose">{value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function MapEmbed({ className }: { className?: string }) {
  const { settings } = useSiteContent();
  const q = settings.map_query || fullAddress(settings);
  if (!q) return null;
  return (
    <iframe
      title={`Map showing ${settings.salon_name}`}
      src={`https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={cn("h-full min-h-[320px] w-full border-0 grayscale-[60%] sepia-[15%]", className)}
    />
  );
}

export function PromotionsSection({ compact }: { compact?: boolean }) {
  const { promotions } = useSiteContent();
  if (!promotions.length) return null;
  return (
    <section className="bg-secondary/60 py-20 md:py-28" aria-labelledby="offers-title">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow>Offers & packages</Eyebrow>
            <h2 id="offers-title" className="mt-4 text-4xl md:text-5xl">Current offers</h2>
          </div>
          {!compact && <Link to="/booking" className={pillStyles.outline}>Book an offer</Link>}
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {promotions.map((p, i) => (
            <Reveal key={p.id} delay={i * 90}>
              <article className="flex h-full flex-col border border-border bg-card p-8 transition-shadow duration-500 hover:shadow-soft">
                {p.badge && <span className="eyebrow">{p.badge}</span>}
                <h3 className="mt-4 text-3xl leading-tight">{p.title}</h3>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                <div className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                  {p.ends_on && (
                    <p className="font-medium text-foreground">
                      Valid until {new Date(p.ends_on + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  )}
                  {p.terms && <p className="mt-1">{p.terms}</p>}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const { testimonials, settings } = useSiteContent();
  if (!testimonials.length && !settings.google_reviews_url) return null;
  return (
    <section className="py-20 md:py-28" aria-labelledby="reviews-title">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="text-center">
          <Eyebrow className="justify-center">Kind words</Eyebrow>
          <h2 id="reviews-title" className="mt-4 text-4xl md:text-5xl">From our guests</h2>
        </div>
        {testimonials.length > 0 && (
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {testimonials.slice(0, 6).map((t, i) => (
              <Reveal key={t.id} delay={i * 90}>
                <figure className="flex h-full flex-col">
                  <span className="font-display text-6xl leading-none text-rose" aria-hidden>“</span>
                  <blockquote className="mt-2 flex-1 font-display text-xl italic leading-relaxed text-foreground/90 md:text-2xl">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-6 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {t.display_name}{t.service && <span className="text-rose"> · {t.service}</span>}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}
        {settings.google_reviews_url && (
          <div className="mt-12 text-center">
            <a href={settings.google_reviews_url} target="_blank" rel="noreferrer" className={pillStyles.outline}>
              <Star className="h-4 w-4" /> Read our Google reviews
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

type GalleryItem = SiteContent["gallery"][number];

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const { media } = useSiteContent();
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [showBefore, setShowBefore] = useState(false);

  return (
    <>
      <div className="columns-2 gap-3 md:columns-3 md:gap-5 [&>*]:mb-3 md:[&>*]:mb-5">
        {items.map((item, i) => {
          const src = media(item.media_url);
          if (!src) return null;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { setActive(item); setShowBefore(false); }}
              className="group relative block w-full break-inside-avoid overflow-hidden bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Enlarge ${item.title || item.category}`}
            >
              {item.media_type === "video" ? (
                <video src={src} muted playsInline preload="metadata" className="w-full" />
              ) : (
                <img
                  src={src}
                  alt={item.title || item.category}
                  loading={i < 3 ? "eager" : "lazy"}
                  decoding="async"
                  className={cn("w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]", i % 3 === 1 ? "aspect-[4/5]" : "aspect-[3/4]")}
                />
              )}
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-ink/70 to-transparent p-4 text-ink-foreground opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <span>
                  <span className="block text-[0.6rem] uppercase tracking-[0.25em] text-rose-soft">{item.category}</span>
                  <span className="font-display text-lg">{item.title}</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </span>
              {item.before_url && (
                <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-[0.6rem] uppercase tracking-[0.2em]">Before & after</span>
              )}
            </button>
          );
        })}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-4xl border-none bg-ink p-0 text-ink-foreground sm:rounded-none [&>button]:hidden">
          <DialogTitle className="sr-only">{active?.title || "Gallery image"}</DialogTitle>
          {active && (
            <div className="relative">
              <button
                onClick={() => setActive(null)}
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ink/70 text-ink-foreground"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
              {active.media_type === "video" ? (
                <video src={media(active.media_url)} controls autoPlay playsInline className="max-h-[80vh] w-full" />
              ) : (
                <img
                  src={showBefore && active.before_url ? media(active.before_url) : media(active.media_url)}
                  alt={active.title || active.category}
                  className="max-h-[80vh] w-full object-contain"
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.25em] text-rose-soft">{active.category}</p>
                  <p className="font-display text-xl">{active.title}</p>
                </div>
                {active.before_url && (
                  <div className="flex overflow-hidden rounded-full border border-ink-foreground/30 text-xs uppercase tracking-[0.18em]">
                    <button onClick={() => setShowBefore(true)} className={cn("px-4 py-2", showBefore && "bg-ink-foreground text-ink")}>Before</button>
                    <button onClick={() => setShowBefore(false)} className={cn("px-4 py-2", !showBefore && "bg-ink-foreground text-ink")}>After</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ServiceRow({ service }: { service: SiteContent["services"][number] }) {
  const { settings } = useSiteContent();
  return (
    <li className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-border py-5">
      <div>
        <h4 className="font-display text-2xl leading-tight">{service.name}</h4>
        {service.description && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">{service.description}</p>}
        <p className="mt-2 flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <Clock className="h-3.5 w-3.5" /> {formatDuration(service.duration_minutes)}
        </p>
      </div>
      <div className="flex flex-col items-end gap-3">
        <span className="font-display text-2xl whitespace-nowrap">{formatPrice(service.price, settings.currency, service.price_from)}</span>
        <Link
          to="/booking"
          search={{ service: service.id }}
          className="text-[0.65rem] uppercase tracking-[0.22em] text-rose underline-offset-4 hover:underline"
        >
          Book
        </Link>
      </div>
    </li>
  );
}
