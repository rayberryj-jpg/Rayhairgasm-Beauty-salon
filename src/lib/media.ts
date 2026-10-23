import hero from "@/assets/hero.jpg";
import interior from "@/assets/interior.jpg";
import nails from "@/assets/nails.jpg";
import braids from "@/assets/braids.jpg";
import makeup from "@/assets/makeup.jpg";
import facial from "@/assets/facial.jpg";
import bridal from "@/assets/bridal.jpg";
import lashes from "@/assets/lashes.jpg";
import silkpress from "@/assets/silkpress.jpg";
import teamAmara from "@/assets/team-amara.jpg";
import teamSofia from "@/assets/team-sofia.jpg";
import teamLea from "@/assets/team-lea.jpg";

/** Built-in sample photography, referenced from the database as "asset:<key>". */
export const SAMPLE_ASSETS: Record<string, string> = {
  hero,
  interior,
  nails,
  braids,
  makeup,
  facial,
  bridal,
  lashes,
  silkpress,
  "team-amara": teamAmara,
  "team-sofia": teamSofia,
  "team-lea": teamLea,
};

export type MediaMap = Record<string, string>;

/** True for paths stored in the private media bucket (uploaded by the owner). */
export function isStoragePath(path: string | null | undefined): path is string {
  return !!path && !path.startsWith("asset:") && !/^https?:\/\//.test(path);
}

/** Turn a stored image reference into a URL the browser can load. */
export function resolveMedia(path: string | null | undefined, media: MediaMap = {}): string {
  if (!path) return "";
  if (path.startsWith("asset:")) return SAMPLE_ASSETS[path.slice(6)] ?? "";
  if (/^https?:\/\//.test(path)) return path;
  return media[path] ?? "";
}

/** Rebase a signed URL onto the browser-facing backend URL. */
export function toBrowserSignedUrl(signedUrl: string, browserBase: string): string {
  const idx = signedUrl.indexOf("/object/sign/");
  if (idx === -1 || !browserBase) return signedUrl;
  return `${browserBase.replace(/\/+$/, "")}/storage/v1${signedUrl.slice(idx)}`;
}
