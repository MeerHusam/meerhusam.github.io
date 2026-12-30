import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/recite", "/work/khutbah", "/work/live-translation", "/work/erada"].map((path) => ({ url: site.url + path }));
}
