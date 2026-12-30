import type { MetadataRoute } from "next";
import { site } from "@/src/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }];
}
