import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/arsitektur",
          "/tanaman",
          "/login",
          "/register",
          "/home",
          "/profil",
          "/bibit",
        ],
      },
    ],
    sitemap: "https://www.akutani.web.id/sitemap.xml",
  };
}
