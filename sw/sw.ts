import { CacheableResponsePlugin } from "workbox-cacheable-response";
import { ExpirationPlugin } from "workbox-expiration";
import { matchPrecache, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { NetworkFirst, NetworkOnly, StaleWhileRevalidate } from "workbox-strategies";

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

const OFFLINE_PAGE = "/offline";

self.addEventListener("install", () => void self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// The shell: home, glossary, about, offline page, scripts, styles, fonts and icons.
precacheAndRoute(self.__WB_MANIFEST);

const ok = new CacheableResponsePlugin({ statuses: [200] });

// Too large to precache; fetched on the first search and refreshed in the background.
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname === "/search-index.json",
  new StaleWhileRevalidate({ cacheName: "search-index", plugins: [ok] }),
);

// One file per surah, fetched when a commentary quotes it.
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.startsWith("/quran/"),
  new StaleWhileRevalidate({
    cacheName: "quran",
    plugins: [ok, new ExpirationPlugin({ maxEntries: 114 })],
  }),
);

// Pages outside the precache. Aphorism pages are cached as they are read; the
// network wins when it answers quickly, so a new deploy shows up. Anything not
// reachable and not cached shows the offline page.
const aphorisms = new NetworkFirst({
  cacheName: "aphorisms",
  networkTimeoutSeconds: 3,
  plugins: [ok, new ExpirationPlugin({ maxEntries: 300 })],
});
const network = new NetworkOnly();
registerRoute(
  new NavigationRoute(async (options) => {
    const strategy = options.url.pathname.startsWith("/hikam/") ? aphorisms : network;
    try {
      return await strategy.handle(options);
    } catch {
      return (await matchPrecache(OFFLINE_PAGE)) ?? Response.error();
    }
  }),
);
