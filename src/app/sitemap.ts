import type { MetadataRoute } from "next";
import { getProductSlugs } from "@/lib/catalog";
import { getPolicies } from "@/lib/policies";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getProductSlugs();
  const pages = ["", "/shop", "/about", "/contact", "/track"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...slugs.map((s) => ({ url: `${site.url}/products/${s}`, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...getPolicies().map((p) => ({ url: `${site.url}/policies/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
