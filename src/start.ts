import { createMiddleware, createStart } from "@tanstack/react-start";
const security = createMiddleware().server(async ({ next, request }) => {
  const result = await next();
  const headers = result.response.headers;
  if (import.meta.env.MODE !== "production" || new URL(request.url).pathname.startsWith("/admin")) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (new URL(request.url).pathname.startsWith("/admin")) {
    headers.set("Cache-Control", "private, no-store");
    headers.set("Referrer-Policy", "no-referrer");
  }
  if (import.meta.env.PROD) {
    headers.set("Strict-Transport-Security", "max-age=31536000");
    headers.set(
      "Content-Security-Policy",
      "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests",
    );
    headers.set(
      "Content-Security-Policy-Report-Only",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data: blob:; connect-src 'self' https://*.supabase.co wss://*.supabase.co",
    );
  }
  if (result.response.status >= 500)
    console.error(JSON.stringify({ event: "server_error", status: result.response.status }));
  return result;
});
export const startInstance = createStart(() => ({ requestMiddleware: [security] }));
