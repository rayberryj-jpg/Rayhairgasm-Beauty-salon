import { createFileRoute } from "@tanstack/react-router";
import { siteContentQuery, useSiteContent } from "@/lib/content";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BookButton, PageHero } from "@/components/site/Primitives";
import { PromotionsSection, ServiceRow } from "@/components/site/Sections";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/services")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({
    meta: [
      { title: "Services & Pricing — Maison Aurélie" },
      { name: "description", content: "Full service menu with prices and durations: braids, silk press, colour, nails, makeup, bridal, facials, lashes and brows." },
      { property: "og:title", content: "Services & Pricing — Maison Aurélie" },
      { property: "og:description", content: "Explore our full menu of hair, nail, skin and bridal services with clear prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { categories, services, media, settings } = useSiteContent();
  const groups = categories
    .map((c) => ({ category: c, items: services.filter((s) => s.category_id === c.id) }))
    .filter((g) => g.items.length > 0);
  const uncategorised = services.filter((s) => !s.category_id || !categories.some((c) => c.id === s.category_id));

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Services & pricing"
        title="The menu"
        intro="Every appointment begins with a consultation. Prices marked “from” depend on length, density or design — we'll always confirm before we begin."
      />

      <nav className="sticky top-20 z-30 border-b border-border bg-background/90 backdrop-blur" aria-label="Service categories">
        <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 py-4 text-[0.68rem] uppercase tracking-[0.2em] md:px-10">
          {groups.map((g) => (
            <a key={g.category.id} href={`#cat-${g.category.id}`} className="whitespace-nowrap text-foreground/70 hover:text-rose">
              {g.category.name}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-5 md:px-10">
        {groups.map((g, i) => {
          const img = media(g.category.image_url);
          return (
            <section key={g.category.id} id={`cat-${g.category.id}`} className="scroll-mt-40 border-b border-border py-16 md:py-24 last:border-none">
              <div className="grid gap-10 md:grid-cols-12 md:gap-16">
                <Reveal className={`md:col-span-4 ${i % 2 ? "md:order-2" : ""}`}>
                  <div className="md:sticky md:top-40">
                    <p className="font-display text-5xl text-rose">{String(i + 1).padStart(2, "0")}</p>
                    <h2 className="mt-3 text-4xl md:text-5xl">{g.category.name}</h2>
                    {g.category.description && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{g.category.description}</p>}
                    {img && (
                      <img src={img} alt={g.category.name} loading="lazy" className="mt-8 hidden aspect-[4/5] w-full rounded-t-full object-cover md:block" />
                    )}
                  </div>
                </Reveal>
                <div className="md:col-span-8">
                  {img && <img src={img} alt="" aria-hidden loading="lazy" className="mb-6 aspect-[16/9] w-full object-cover md:hidden" />}
                  <ul>
                    {g.items.map((s) => <ServiceRow key={s.id} service={s} />)}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
        {uncategorised.length > 0 && (
          <section className="py-16">
            <h2 className="text-4xl">More treatments</h2>
            <ul className="mt-6">{uncategorised.map((s) => <ServiceRow key={s.id} service={s} />)}</ul>
          </section>
        )}
        {services.length === 0 && (
          <p className="py-24 text-center text-muted-foreground">Our service menu is being updated. Please contact {settings.salon_name} for prices.</p>
        )}
      </div>

      <PromotionsSection />

      <section className="py-20 text-center">
        <h2 className="text-4xl md:text-5xl">Not sure what to book?</h2>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">Book a consultation-led appointment or message us — we're happy to advise.</p>
        <div className="mt-8"><BookButton /></div>
      </section>
    </SiteLayout>
  );
}
