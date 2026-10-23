import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { siteContentQuery, useSiteContent } from "@/lib/content";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BookButton, PageHero } from "@/components/site/Primitives";
import { GalleryGrid } from "@/components/site/Sections";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/gallery")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({
    meta: [
      { title: "Gallery & Portfolio — Maison Aurélie" },
      { name: "description", content: "Hairstyles, braids, nail designs, makeup, bridal looks and skincare results from our atelier." },
      { property: "og:title", content: "Gallery — Maison Aurélie" },
      { property: "og:description", content: "Browse recent hair, nail, makeup and bridal work." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const { gallery } = useSiteContent();
  const categories = ["All", ...Array.from(new Set(gallery.map((g) => g.category)))];
  const [filter, setFilter] = useState("All");
  const items = filter === "All" ? gallery : gallery.filter((g) => g.category === filter);

  return (
    <SiteLayout>
      <PageHero eyebrow="Portfolio" title="The gallery" intro="A selection of recent work. Tap any image to see it in full." />
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
        <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter gallery">
          {categories.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={filter === c}
              onClick={() => setFilter(c)}
              className={cn(
                "rounded-full border px-5 py-2 text-[0.68rem] uppercase tracking-[0.2em] transition-colors",
                filter === c ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        {items.length ? <GalleryGrid items={items} /> : <p className="py-20 text-center text-muted-foreground">New work coming soon.</p>}
      </section>
      <section className="border-t border-border bg-sand/50 py-20 text-center">
        <h2 className="text-4xl md:text-5xl">Love a look?</h2>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">Bring a screenshot to your appointment and we'll tailor it to you.</p>
        <div className="mt-8"><BookButton /></div>
      </section>
    </SiteLayout>
  );
}
