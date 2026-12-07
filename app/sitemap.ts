import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.akutani.web.id/",
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
