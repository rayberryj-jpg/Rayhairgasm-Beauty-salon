import { createFileRoute } from "@tanstack/react-router";
import { siteContentQuery, useSiteContent } from "@/lib/content";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BookButton, Eyebrow, PageHero, SectionHeading } from "@/components/site/Primitives";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({
    meta: [
      { title: "About Us & Our Team — Maison Aurélie" },
      { name: "description", content: "Our story, philosophy and the specialists behind Maison Aurélie's hair, nail, skin and bridal services." },
      { property: "og:title", content: "About Maison Aurélie" },
      { property: "og:description", content: "Meet the team and discover the philosophy behind our beauty atelier." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { settings, staff, media, categories } = useSiteContent();
  const pillars = [
    { title: "Our philosophy", body: settings.about_philosophy },
    { title: "How we care for you", body: settings.about_care },
  ].filter((p) => p.body);

  return (
    <SiteLayout>
      <PageHero eyebrow="About us" title={<>The story of {settings.salon_name}</>} />

      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-start gap-14 px-5 md:grid-cols-12 md:px-10">
          <Reveal className="md:col-span-5">
            <img
              src={media(settings.about_image)}
              alt={`The ${settings.salon_name} salon`}
              loading="lazy"
              className="aspect-[4/5] w-full rounded-t-full object-cover"
            />
          </Reveal>
          <Reveal className="md:col-span-7 md:pt-10" delay={120}>
            <Eyebrow>Where it began</Eyebrow>
            <p className="mt-6 font-display text-2xl leading-relaxed md:text-3xl">{settings.about_story}</p>
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-border pt-8 sm:grid-cols-3">
              {settings.years_experience > 0 && <Stat value={`${settings.years_experience}+`} label="Years of experience" />}
              <Stat value={String(staff.length)} label="Specialists" />
              <Stat value={String(categories.length)} label="Disciplines" />
            </div>
          </Reveal>
        </div>
      </section>

      {pillars.length > 0 && (
        <section className="bg-ink py-20 text-ink-foreground md:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-2 md:px-10">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 120}>
                <p className="font-display text-6xl text-rose">0{i + 1}</p>
                <h2 className="mt-4 text-4xl">{p.title}</h2>
                <p className="mt-5 max-w-lg leading-relaxed text-ink-muted">{p.body}</p>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {staff.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <SectionHeading eyebrow="The team" title="Meet your specialists" />
            <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {staff.map((m, i) => (
                <Reveal key={m.id} delay={(i % 3) * 100}>
                  <article>
                    <div className="overflow-hidden bg-muted">
                      {media(m.photo_url) ? (
                        <img src={media(m.photo_url)} alt={m.name} loading="lazy" width={880} height={1100} className="aspect-[4/5] w-full object-cover" />
                      ) : (
                        <div className="flex aspect-[4/5] items-center justify-center font-display text-6xl text-rose">{m.name.charAt(0)}</div>
                      )}
                    </div>
                    <p className="mt-5 text-[0.62rem] uppercase tracking-[0.25em] text-rose">{m.role}</p>
                    <h3 className="mt-1 text-3xl">{m.name}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{m.bio}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border bg-sand/50 py-20 text-center">
        <h2 className="text-4xl md:text-5xl">Ready when you are.</h2>
        <div className="mt-8"><BookButton /></div>
      </section>
    </SiteLayout>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-5xl">{value}</p>
      <p className="mt-1 text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
    </div>
  );
}
