import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy. Everything comes from this site except Google
 * Analytics, which only loads after a visitor accepts it.
 */
const analytics = "https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${analytics}`,
  "font-src 'self' data:",
  `connect-src 'self' ${analytics}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // Only on Vercel, which is always https. A local production run is http.
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "2mb" } },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      { source: "/api/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },

  /** Addresses from the old PHP site, so that existing links and search results still work. */
  async redirects() {
    const byId = (source: string, key: string, ids: Record<string, string>) =>
      Object.entries(ids).map(([value, destination]) => ({
        source, has: [{ type: "query" as const, key, value }], destination, permanent: true,
      }));
    return [
      ...byId("/program.php", "programId", {
        21: "/programmes/reforestation",
        23: "/programmes/biomedical-waste",
        24: "/programmes/wetlands-and-mangroves",
        25: "/programmes/clean-energy",
        26: "/programmes/sustainable-agriculture",
        27: "/programmes/environmental-education",
      }),
      ...byId("/project.php", "projectId", {
        1: "/projects/greening-wajir",
        3: "/projects/reforestation-in-wajir",
        4: "/projects/tree-planting-and-seedball-throwing",
        5: "/projects/greening-siaya-county",
      }),
      ...byId("/story.php", "storyId", {
        1: "/stories/planting-with-schools-in-siaya",
        2: "/stories/women-leading-conservation-in-wajir",
        3: "/stories/security-officers-plant-trees-in-wajir",
      }),
      ...Object.entries({
        "/index.php": "/",
        "/program.php": "/programmes",
        "/project.php": "/projects",
        "/projects.php": "/projects",
        "/story.php": "/stories",
        "/stories.php": "/stories",
        "/about-us.php": "/about",
        "/profile.php": "/about",
        "/partners.php": "/partners",
        "/register.php": "/join",
        "/register-volunteer.php": "/join/volunteer",
        "/register-partner.php": "/join/partner",
        "/register-organization.php": "/join/organisation",
        "/news.php": "/news",
        "/advocacy.php": "/advocacy",
        "/initiatives.php": "/programmes",
        "/contact-us.php": "/contact",
        "/contact-us": "/contact",
        "/donate.php": "/donate",
      }).map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
};

export default nextConfig;
