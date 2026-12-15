import { existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";

/**
 * Serve a built site from `root` on a free local port, resolving
 * extensionless paths to `.html` as the Worker's asset handling does. Requests
 * under /api/ go to `api` when given, and fail with 503 otherwise, which the
 * print view treats as "no site data".
 */
export function serveSite(root: string, api: string | null): { url: string; stop: () => void } {
  const base = resolve(root);
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const url = new URL(request.url);
      if (url.pathname.startsWith("/api/")) {
        if (api === null) return Response.json({ error: "no API" }, { status: 503 });
        const target = new URL(url.pathname + url.search, api);
        const upstream = await fetch(target, { headers: { accept: "application/json" } });
        // fetch has already decoded the body, so the upstream encoding headers must not pass on.
        return new Response(await upstream.arrayBuffer(), {
          status: upstream.status,
          headers: { "content-type": upstream.headers.get("content-type") ?? "application/json" },
        });
      }
      const file = resolveFile(base, decodeURIComponent(url.pathname));
      return file === null
        ? new Response("not found", { status: 404 })
        : new Response(Bun.file(file));
    },
  });
  return { url: `http://127.0.0.1:${server.port}`, stop: () => void server.stop(true) };
}

function resolveFile(base: string, pathname: string): string | null {
  const path = normalize(join(base, pathname));
  if (path !== base && !path.startsWith(base + sep)) return null;
  const candidates = extname(path) ? [path] : [`${path}.html`, join(path, "index.html")];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
}
