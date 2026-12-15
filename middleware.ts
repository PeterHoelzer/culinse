import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { legacyTopicTarget } from "./lib/browse/slugs";
import { goneRecipeLocale, goneRecipeResponse } from "./lib/goneRecipes";

// ─── next-intl locale middleware ─────────────────────────────────────────────
const intlMiddleware = createMiddleware(routing);

// Protected routes — without locale prefix (checked against pathname after stripping locale)
// NOTE: "/collections" is intentionally NOT a blanket prefix here. Its public
// sub-pages (/collections/explore and /collections/<id>) are server-rendered SEO
// landing pages listed in the sitemap and MUST stay reachable by anonymous users
// and crawlers. Only the user's own collections index is gated — see isProtected.
const PROTECTED_PATHS = [
  "/admin",
  "/meal-planner",
  "/wochenplaner",
  "/planner",
  "/saved",
  "/profile",
  "/onboarding",
  "/my-recipes",
];
// "/recipes" ist die öffentliche Stöberseite, "/recipes/<slug>" ihre Themenseiten
// (09.11.2026), "/recipes/<slug>/<seitenzahl>" deren Folgeseiten (12.11.2026).
// Der Rezept-Editor darunter (create, import, <id>/edit) bleibt hinter dem
// Login, siehe isRecipeEditor.

async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rezepte fremder Anbieter gibt es seit 13.09.2026 nicht mehr. Ihre alten
  // Adressen antworten mit 410 statt 404 (lib/goneRecipes.ts).
  const goneLocale = goneRecipeLocale(pathname);
  if (goneLocale) return goneRecipeResponse(goneLocale);

  // Themenseiten (/de/recipes/<slug>) lesen seit 12.11.2026 keine Parameter mehr,
  // damit sie aus dem Cache kommen. Alte Adressen mit ?page= oder ?sort= gehen
  // dauerhaft auf die neue Form (/recipes/<slug>/<seite> bzw. /recipes?…).
  const topic = pathname.match(/^\/([a-z]{2})\/recipes\/([^/]+)\/?$/);
  if (topic && (request.nextUrl.searchParams.has("page") || request.nextUrl.searchParams.has("sort"))) {
    const target = legacyTopicTarget(topic[1], topic[2], request.nextUrl.searchParams);
    if (target) return NextResponse.redirect(new URL(target, request.url), 308);
  }

  // Skip locale middleware for API routes and static files
  const isApiRoute = pathname.startsWith("/api/");
  const isStaticFile =
    /\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|css|woff|woff2|mp4|webm|mov|m4v|vtt|html)$/.test(pathname);
  // Skip locale middleware for SEO files (sitemap, robots) — must stay at root
  const isSeoFile = pathname === "/sitemap.xml" || pathname === "/robots.txt";
  // Skip locale middleware for the OAuth/magic-link callback. It lives at
  // /auth/callback (no locale); with localePrefix "always" next-intl would
  // otherwise redirect it to /en/auth/callback (which doesn't exist → 404),
  // so the login code would never be exchanged for a session.
  const isAuthRoute = pathname.startsWith("/auth/");
  // Kernfusion-Seiten (Support + Datenschutz für die App) leben ohne Locale-Präfix:
  // die URLs stehen so im App Store und dürfen nicht nach /en/... umgeleitet werden.
  const isKernfusionRoute = pathname === "/kernfusion" || pathname.startsWith("/kernfusion/");
  // Copper City (Papas Detektivspiel): Support + Datenschutz, ebenfalls feste URLs ohne Locale (01.11.2026)
  const isCopperCityRoute = pathname === "/copper-city" || pathname.startsWith("/copper-city/");
  // Impressum, Datenschutz, Support: feste Adressen ohne Locale (stehen in den Apps und im App Store)
  const isLegalRoute = /^\/(impressum|datenschutz|support)\/?$/.test(pathname);

  // ─── next-intl: run first, capture headers it sets ──────────────────────────
  let intlHeaders: Headers | null = null;
  if (!isApiRoute && !isStaticFile && !isSeoFile && !isAuthRoute && !isKernfusionRoute && !isCopperCityRoute && !isLegalRoute) {
    const intlResponse = intlMiddleware(request);
    // If it's a redirect (e.g. / → /en), return immediately
    if (intlResponse.status !== 200) {
      return intlResponse;
    }
    // intlMiddleware sets x-next-intl-locale (and possibly cookies) that server
    // components need to determine the locale via getTranslations().
    intlHeaders = intlResponse.headers;
  }

  // ─── Supabase auth / session ────────────────────────────────────────────────
  // Build request headers that include the intl locale headers so that
  // getTranslations() in server components can read the locale.
  const requestHeaders = new Headers(request.headers);
  if (intlHeaders) {
    intlHeaders.forEach((value, key) => {
      requestHeaders.set(key, value);
    });
  }

  // supabaseResponse is recreated in setAll() when Supabase refreshes the
  // session token.  We use a mutable reference so the updated version is
  // returned at the end of the function.
  let supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } });
  let cookiesRefreshed = false;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Write the refreshed token back onto the incoming request so that
          // downstream server components see the new session.
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          // Rebuild the Cookie header from the mutated request.cookies so the
          // forwarded request always carries the latest token.
          requestHeaders.set(
            "cookie",
            request.cookies.getAll().map(({ name, value }) => `${name}=${value}`).join("; ")
          );
          // Recreate the response so it forwards the updated request headers.
          supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } });
          // Set the new cookies on the response so the browser updates them.
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
          cookiesRefreshed = true;
        },
      },
    }
  );

  // Refresh session (keeps Supabase cookies alive)
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Strip locale prefix (/en/collections → /collections) for route matching
  // Alle Sprachen aus i18n/routing.ts. Vorher standen hier nur sieben von 16
  // fest im Muster; in den übrigen neun griff der Schutz deshalb nicht.
  const localePattern = new RegExp(`^/(${routing.locales.join("|")})(/|$)`);
  const strippedPath = pathname.replace(localePattern, "/");

  // Gate only the user's OWN collections index (/collections or /collections/),
  // never the public sub-pages /collections/explore and /collections/<id>, which
  // must stay crawlable for SEO (they're in the sitemap and server-render their
  // own content; private collections are access-gated client-side).
  const isCollectionsIndex =
    strippedPath === "/collections" || strippedPath === "/collections/";

  // Match on segment boundaries: "/recipes" must gate "/recipes" and
  // "/recipes/create", but not an unrelated route like "/recipes-blog".
  // Öffentlich ist genau ein Abschnitt unter /recipes, der nicht create oder
  // import heißt; alles Tiefere (z. B. <id>/edit) gehört zum Editor.
  // Ausnahme: /recipes/<slug>/<seitenzahl> sind die Folgeseiten der Themenseiten.
  const isRecipeEditor = /^\/recipes\/(?:(?:create|import)(?:\/|$)|[^/]+\/(?!\d+\/?$)[^/])/.test(strippedPath);

  const isProtected =
    isCollectionsIndex ||
    isRecipeEditor ||
    PROTECTED_PATHS.some(
      (path) => strippedPath === path || strippedPath.startsWith(`${path}/`)
    );

  // getSession() liest nur das Cookie, ohne die Unterschrift prüfen zu lassen;
  // ein selbst gebautes Cookie käme damit an der Weiterleitung vorbei (die
  // Daten selbst schützt der Zeilenschutz der Datenbank). Für geschützte
  // Seiten fragt deshalb getUser() beim Anmeldedienst nach; für alle anderen
  // Seiten bleibt es beim günstigen Cookie-Blick (13.12.2026).
  let signedIn = Boolean(session);
  if (isProtected && signedIn) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);
  }

  if (isProtected && !signedIn) {
    // Detect locale from URL or default to "en"
    const localeMatch = pathname.match(localePattern);
    const locale = localeMatch ? localeMatch[1] : "en";
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Erneuert Supabase die Anmeldung, trägt die Antwort ein persönliches Cookie.
  // Viele Seiten sind für alle gleich und liegen bei Cloudflare im Speicher;
  // eine Antwort mit Cookie darf dort nie abgelegt werden. Die beiden
  // CDN-Kopfzeilen gelten nur für den Zwischenspeicher und werden von Next
  // nicht überschrieben (anders als Cache-Control bei vorgerenderten Seiten).
  if (cookiesRefreshed) {
    supabaseResponse.headers.set("Cache-Control", "private, no-store");
    supabaseResponse.headers.set("CDN-Cache-Control", "no-store");
    supabaseResponse.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  }

  return supabaseResponse;
}

export default proxy;

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf|xml|txt|md|mp4|webm|mov|m4v|vtt|html)$).*)",
  ],
};
