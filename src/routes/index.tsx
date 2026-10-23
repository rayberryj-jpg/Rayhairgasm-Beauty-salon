import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { siteContentQuery, useSiteContent, fullAddress } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Eyebrow, SectionHeading, pillStyles, BookButton } from "@/components/site/Primitives";
import { Reveal } from "@/components/site/Reveal";
import {
  ContactList,
  GalleryGrid,
  OpeningHoursList,
  PromotionsSection,
  TestimonialsSection,
} from "@/components/site/Sections";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({
    meta: [
      { title: "Maison Aurélie — Hair, Nails, Skin & Bridal Beauty Atelier" },
      {
        name: "description",
        content:
          "An appointment-led beauty atelier for braids, silk presses, colour, nails, facials, lashes and bridal makeup. Book online or via WhatsApp.",
      },
      { property: "og:title", content: "Maison Aurélie — Beauty Atelier" },
      {
        property: "og:description",
        content: "Quiet luxury for hair, skin & nails. Book your appointment online.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <Intro />
      <FeaturedServices />
      <PromotionsSection compact />
      <GalleryPreview />
      <TestimonialsSection />
      <Visit />
      <FinalCta />
    </SiteLayout>
  );
}

function Hero() {
  const { settings, media, categories } = useSiteContent();
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-10 md:grid-cols-12 md:px-10 md:pb-24 md:pt-16">
        <div className="md:col-span-6 lg:col-span-5">
          <Eyebrow>{settings.tagline || "Beauty atelier"}{settings.city && ` · ${settings.city}`}</Eyebrow>
          <h1 className="mt-6 text-[2.9rem] leading-[0.98] text-balance-pretty sm:text-6xl lg:text-[5.2rem]">
            {settings.hero_title || settings.salon_name}
          </h1>
          <p className="mt-7 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">{settings.hero_subtitle}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <BookButton />
            <Link to="/services" className={pillStyles.outline}>Explore our services</Link>
          </div>
          {settings.years_experience > 0 && (
            <div className="mt-12 flex items-center gap-6 border-t border-border pt-6">
              <div>
                <p className="font-display text-4xl">{settings.years_experience}+</p>
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground">Years of craft</p>
              </div>
              <span className="h-10 w-px bg-border" />
              <div>
                <p className="font-display text-4xl">{categories.length}</p>
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground">Beauty disciplines</p>
              </div>
            </div>
          )}
        </div>
        <div className="relative md:col-span-6 lg:col-span-7">
          <div className="relative ml-auto aspect-[4/5] w-full max-w-[560px] overflow-hidden rounded-t-full shadow-soft md:aspect-[5/6]">
            <img
              src={media(settings.hero_image)}
              alt={`Beauty work at ${settings.salon_name}`}
              width={1600}
              height={1104}
              fetchPriority="high"
              className="h-full w-full object-cover object-[60%_30%]"
            />
          </div>
          <div className="absolute -left-2 bottom-10 hidden max-w-[220px] bg-background p-5 shadow-soft md:block lg:left-6">
            <p className="eyebrow">By appointment</p>
            <p className="mt-2 font-display text-xl leading-snug">Unhurried visits, considered results.</p>
          </div>
          <div className="pointer-events-none absolute -right-16 top-8 hidden h-64 w-64 rounded-full border border-rose/40 lg:block" aria-hidden />
        </div>
      </div>
      <div className="border-y border-border bg-ink py-4 text-ink-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-8 gap-y-2 px-5 text-[0.68rem] uppercase tracking-[0.3em] md:justify-between md:px-10">
          {categories.map((c) => (
            <span key={c.id} className="flex items-center gap-3">
              <span className="h-1 w-1 rounded-full bg-rose" aria-hidden />
              {c.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Intro() {
  const { settings, media } = useSiteContent();
  return (
    <section className="py-20 md:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:grid-cols-2 md:gap-20 md:px-10">
        <Reveal className="order-2 md:order-1">
          <div className="relative">
            <img
              src={media(settings.about_image)}
              alt={`Inside ${settings.salon_name}`}
              loading="lazy"
              width={1408}
              height={1008}
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute -bottom-6 -right-4 hidden h-32 w-32 bg-gradient-rose md:block" aria-hidden />
          </div>
        </Reveal>
        <Reveal className="order-1 md:order-2" delay={120}>
          <SectionHeading eyebrow="Welcome" title={settings.intro_title} intro={settings.intro_text} />
          <Link to="/about" className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-foreground hover:text-rose">
            Our story <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function FeaturedServices() {
  const { services, categories, media, settings } = useSiteContent();
  const featured = services.filter((s) => s.is_featured).slice(0, 6);
  const list = featured.length ? featured : services.slice(0, 6);
  if (!list.length) return null;
  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? "";
  return (
    <section className="bg-sand/50 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="Signature services" title="Our most-loved treatments" />
          <Link to="/services" className={pillStyles.outline}>Full menu & prices</Link>
        </div>
        <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => {
            const img = media(s.image_url) || media(categories.find((c) => c.id === s.category_id)?.image_url);
            return (
              <Reveal key={s.id} delay={(i % 3) * 90}>
                <Link to="/booking" search={{ service: s.id }} className="group block">
                  <div className="overflow-hidden bg-muted">
                    {img && (
                      <img
                        src={img}
                        alt={s.name}
                        loading="lazy"
                        width={880}
                        height={1100}
                        className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <div className="mt-5 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-[0.62rem] uppercase tracking-[0.25em] text-rose">{catName(s.category_id)}</p>
                      <h3 className="mt-1 text-2xl">{s.name}</h3>
                    </div>
                    <p className="whitespace-nowrap font-display text-xl">{formatPrice(s.price, settings.currency, true)}</p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function GalleryPreview() {
  const { gallery } = useSiteContent();
  const items = (gallery.filter((g) => g.is_featured).length ? gallery.filter((g) => g.is_featured) : gallery).slice(0, 6);
  if (!items.length) return null;
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="Portfolio" title="Recent work from the atelier" />
          <Link to="/gallery" className={pillStyles.outline}>View the gallery</Link>
        </div>
        <div className="mt-12">
          <GalleryGrid items={items} />
        </div>
      </div>
    </section>
  );
}

function Visit() {
  const { settings } = useSiteContent();
  return (
    <section className="border-t border-border bg-card py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 md:grid-cols-2 md:px-10">
        <div>
          <SectionHeading eyebrow="Visit us" title="Find the atelier" intro={fullAddress(settings)} />
          <ContactList className="mt-10" />
        </div>
        <div className="bg-background p-8 md:p-10">
          <h3 className="text-3xl">Opening hours</h3>
          <OpeningHoursList className="mt-6" />
          <Link to="/contact" className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] hover:text-rose">
            Map & directions <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  const { settings, media } = useSiteContent();
  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      <img
        src={media("asset:interior")}
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="relative mx-auto max-w-4xl px-5 py-24 text-center md:py-36">
        <Eyebrow className="justify-center">Your appointment awaits</Eyebrow>
        <h2 className="mt-6 text-5xl leading-[1.02] md:text-7xl">Take an hour that's entirely yours.</h2>
        <p className="mx-auto mt-6 max-w-lg text-ink-muted">
          Choose your service, pick a time that suits you and we'll take care of the rest at {settings.salon_name}.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <BookButton variant="rose" />
          <Link to="/contact" className={pillStyles.light}>Contact us</Link>
        </div>
      </div>
    </section>
  );
}
