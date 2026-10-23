import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getSiteContent } from "@/lib/content.functions";
import { resolveMedia } from "@/lib/media";
import { isPromotionLive, toDateKey } from "@/lib/format";

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getSiteContent(),
  staleTime: 60_000,
});

export type SiteContent = Awaited<ReturnType<typeof getSiteContent>>;
export type Settings = NonNullable<SiteContent["settings"]>;
export type Service = SiteContent["services"][number];
export type Category = SiteContent["categories"][number];
export type StaffMember = SiteContent["staff"][number];

export function useSiteContent() {
  const { data } = useSuspenseQuery(siteContentQuery);
  const settings = data.settings as Settings;
  const media = (path: string | null | undefined) => resolveMedia(path, data.media);
  const today = toDateKey(new Date());
  const promotions = data.promotions.filter((p) => isPromotionLive(p, today));
  const services = data.services.filter((s) => s.is_active);
  return { ...data, settings, services, promotions, media };
}

export function fullAddress(s: Settings) {
  return [s.address_line, s.city, s.postcode].filter(Boolean).join(", ");
}
