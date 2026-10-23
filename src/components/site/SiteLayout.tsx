import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Phone, MessageCircle, CalendarHeart, Instagram, Facebook, MapPin, Mail } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSiteContent, fullAddress } from "@/lib/content";
import { telLink, whatsappLink, WEEK_ORDER, WEEKDAYS, formatTime } from "@/lib/format";
import { pillStyles } from "./Primitives";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services & Pricing" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
] as const;

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.59-2.6 2.6 2.6 0 0 1 3.33-2.5V9.66a5.7 5.7 0 0 0-.74-.05A5.69 5.69 0 0 0 4.17 15.3 5.69 5.69 0 0 0 9.86 21a5.69 5.69 0 0 0 5.69-5.69V9.01a7.35 7.35 0 0 0 4.28 1.37V7.3a4.28 4.28 0 0 1-3.23-1.48Z" />
    </svg>
  );
}

export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  const { settings, media } = useSiteContent();
  const logo = media(settings.logo_url);
  return (
    <Link to="/" className={cn("group flex flex-col leading-none", className)} aria-label={`${settings.salon_name} home`}>
      {logo ? (
        <img src={logo} alt={settings.salon_name} className="h-10 w-auto object-contain" />
      ) : (
        <>
          <span className={cn("font-display text-2xl tracking-wide md:text-[1.7rem]", light ? "text-ink-foreground" : "text-foreground")}>
            {settings.salon_name}
          </span>
          {settings.tagline && (
            <span className="mt-1 text-[0.6rem] uppercase tracking-[0.42em] text-rose">{settings.tagline}</span>
          )}
        </>
      )}
    </Link>
  );
}

export function SocialLinks({ className }: { className?: string }) {
  const { settings } = useSiteContent();
  const items = [
    { href: settings.instagram_url, label: "Instagram", icon: Instagram },
    { href: settings.tiktok_url, label: "TikTok", icon: TikTokIcon },
    { href: settings.facebook_url, label: "Facebook", icon: Facebook },
  ].filter((i) => i.href);
  if (!items.length) return null;
  return (
    <div className={cn("flex gap-3", className)}>
      {items.map(({ href, label, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-current/25 transition-colors hover:border-rose hover:text-rose"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-10">
        <Wordmark />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="relative text-[0.72rem] uppercase tracking-[0.2em] text-foreground/75 transition-colors hover:text-foreground data-[status=active]:text-foreground after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-rose after:transition-all hover:after:w-full data-[status=active]:after:w-full"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/booking" className={cn(pillStyles.solid, "hidden px-6 py-3 sm:inline-flex")}>
            Book now
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm bg-background">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-12 flex flex-col gap-1 px-2" aria-label="Mobile">
                {[...NAV, { to: "/booking", label: "Book an appointment" } as const].map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setOpen(false)}
                    activeOptions={{ exact: n.to === "/" }}
                    className="border-b border-border py-4 font-display text-2xl data-[status=active]:text-rose"
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-8 px-2">
                <SocialLinks />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { settings, hours } = useSiteContent();
  const byDay = new Map(hours.map((h) => [h.weekday, h]));
  return (
    <footer className="bg-ink pb-28 pt-20 text-ink-foreground lg:pb-12">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-4">
          <Wordmark light />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink-muted">{settings.hero_subtitle}</p>
          <SocialLinks className="mt-8" />
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow">Visit</p>
          <ul className="mt-5 space-y-3 text-sm text-ink-muted">
            {fullAddress(settings) && (
              <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose" />{fullAddress(settings)}</li>
            )}
            {settings.phone && (
              <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-rose" /><a href={telLink(settings.phone)} className="hover:text-ink-foreground">{settings.phone}</a></li>
            )}
            {settings.email && (
              <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-rose" /><a href={`mailto:${settings.email}`} className="break-all hover:text-ink-foreground">{settings.email}</a></li>
            )}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow">Hours</p>
          <ul className="mt-5 space-y-1.5 text-sm text-ink-muted">
            {WEEK_ORDER.map((d) => {
              const h = byDay.get(d);
              return (
                <li key={d} className="flex justify-between gap-4">
                  <span>{WEEKDAYS[d].slice(0, 3)}</span>
                  <span>{h?.is_open ? `${formatTime(h.open_time)} – ${formatTime(h.close_time)}` : "Closed"}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow">Explore</p>
          <ul className="mt-5 space-y-2.5 text-sm text-ink-muted">
            {NAV.map((n) => (
              <li key={n.to}><Link to={n.to} className="hover:text-ink-foreground">{n.label}</Link></li>
            ))}
            <li><Link to="/booking" className="hover:text-ink-foreground">Book online</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-7xl flex-col gap-3 border-t border-ink-foreground/10 px-5 pt-8 text-xs text-ink-muted md:flex-row md:justify-between md:px-10">
        <p>© {new Date().getFullYear()} {settings.salon_name}. All rights reserved.</p>
        <Link to="/admin" className="hover:text-ink-foreground">Owner login</Link>
      </div>
    </footer>
  );
}

function MobileActionBar() {
  const { settings } = useSiteContent();
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.salon_name}, I'd like to book an appointment.`);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur lg:hidden">
      <div className="grid grid-cols-3 text-[0.65rem] uppercase tracking-[0.16em]">
        {settings.phone ? (
          <a href={telLink(settings.phone)} className="flex flex-col items-center gap-1 py-3 text-foreground/80">
            <Phone className="h-4 w-4" /> Call
          </a>
        ) : <span />}
        {wa ? (
          <a href={wa} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 py-3 text-foreground/80">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        ) : <span />}
        <Link to="/booking" className="flex flex-col items-center gap-1 bg-primary py-3 text-primary-foreground">
          <CalendarHeart className="h-4 w-4" /> Book
        </Link>
      </div>
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const { settings } = useSiteContent();
  const accent = /^#[0-9a-fA-F]{6}$/.test(settings.accent_color) ? settings.accent_color : undefined;
  const style = accent ? ({ "--rose": accent } as CSSProperties) : undefined;
  return (
    <div style={style} className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <MobileActionBar />
    </div>
  );
}
