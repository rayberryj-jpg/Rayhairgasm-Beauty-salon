import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { siteContentQuery, useSiteContent } from "@/lib/content";
import { whatsappLink } from "@/lib/format";
import { SiteLayout, SocialLinks } from "@/components/site/SiteLayout";
import { BookButton, PageHero, pillStyles } from "@/components/site/Primitives";
import { ContactList, MapEmbed, OpeningHoursList } from "@/components/site/Sections";

export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: () => ({
    meta: [
      { title: "Contact & Location — Maison Aurélie" },
      { name: "description", content: "Phone, WhatsApp, email, address, map and opening hours for Maison Aurélie beauty atelier." },
      { property: "og:title", content: "Contact Maison Aurélie" },
      { property: "og:description", content: "Find us, call, message on WhatsApp or book online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { settings } = useSiteContent();
  const wa = whatsappLink(settings.whatsapp, `Hello ${settings.salon_name}, I have a question.`);
  return (
    <SiteLayout>
      <PageHero eyebrow="Contact" title="Come and see us" intro="Call, message or drop by — we'd love to hear from you." />
      <section className="mx-auto grid max-w-7xl gap-14 px-5 py-16 md:grid-cols-12 md:px-10 md:py-24">
        <div className="md:col-span-5">
          <ContactList />
          <div className="mt-10 flex flex-wrap gap-3">
            <BookButton />
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className={pillStyles.outline}>
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            )}
          </div>
          <div className="mt-10">
            <p className="eyebrow">Follow along</p>
            <SocialLinks className="mt-4" />
          </div>
        </div>
        <div className="md:col-span-7">
          <div className="overflow-hidden border border-border">
            <MapEmbed className="min-h-[380px]" />
          </div>
          <div className="mt-8 bg-card p-8">
            <h2 className="text-3xl">Opening hours</h2>
            <OpeningHoursList className="mt-5" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
