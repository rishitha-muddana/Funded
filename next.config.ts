import type { NextConfig } from "next";

/* GitHub Pages serves files and can't run code. `npm run build:pages` writes the whole site to out/ and leaves out
   the one part that needs a server, app/api/live/route.ts, by only counting .tsx files as pages. */
const pages = process.env.BUILD_FOR === "pages";
const base = pages ? "/Funded" : "";
const headers = [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }];

const config: NextConfig = {
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BASE: base },
  ...(pages
    ? { output: "export", basePath: base, trailingSlash: true, pageExtensions: ["tsx"] }
    : { headers: async () => [{ source: "/:path*", headers }] }),
};
export default config;
