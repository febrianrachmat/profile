import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { works } from "@/lib/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/work", "/about", "/stack", "/contact"].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const caseStudies = works.map((w) => ({
    url: `${siteUrl}/work/${w.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: w.hasCaseStudy ? 0.8 : 0.6,
  }));

  return [...pages, ...caseStudies];
}
