import { preview } from "../hikam/data.ts";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const SITE_NAME = "al-Ḥikam";
export const SITE_IMAGE_PATH = "/og/site.jpg";
const DESCRIPTION_LENGTH = 200;

export type PageMeta = {
  title: string;
  description?: string | undefined;
  /** Path of the page, such as "/hikam/7". */
  path: string;
  /** Path of the card image. */
  image: string;
  imageAlt: string;
};

export type MetaTag = { property?: string; name?: string; content: string };

export function ogImagePath(number: number): string {
  return `/og/${number}.jpg`;
}

/** Collapse whitespace and cut at a word boundary, ending in an ellipsis when shortened. */
export function ogDescription(text: string, maxLength = DESCRIPTION_LENGTH): string {
  return preview(text, maxLength);
}

export function absoluteUrl(path: string, origin: string): string {
  return new URL(path, `${origin.replace(/\/+$/, "")}/`).href;
}

/** The public path of a page: no ".html" (the Worker serves extensionless URLs) and no trailing slash. */
export function pagePath(pathname: string): string {
  const path = pathname.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");
  return path.length > 1 ? path.replace(/\/+$/, "") : "/";
}

export function buildMeta(page: PageMeta, origin: string): { canonical: string; tags: MetaTag[] } {
  const canonical = absoluteUrl(pagePath(page.path), origin);
  const tags: MetaTag[] = [
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: page.title },
    ...(page.description ? [{ property: "og:description", content: page.description }] : []),
    { property: "og:url", content: canonical },
    { property: "og:locale", content: "en_GB" },
    { property: "og:locale:alternate", content: "ar_AR" },
    { property: "og:image", content: absoluteUrl(page.image, origin) },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: String(OG_IMAGE_WIDTH) },
    { property: "og:image:height", content: String(OG_IMAGE_HEIGHT) },
    { property: "og:image:alt", content: page.imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: page.title },
    ...(page.description ? [{ name: "twitter:description", content: page.description }] : []),
    { name: "twitter:image", content: absoluteUrl(page.image, origin) },
    { name: "twitter:image:alt", content: page.imageAlt },
  ];
  return { canonical, tags };
}
