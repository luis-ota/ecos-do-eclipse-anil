// Minimal static server for local play: bun run serve
const port = Number(process.env.PORT ?? 5173);
const root = new URL('..', import.meta.url).pathname;

const server = Bun.serve({
  port,
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = Bun.file(`${root}${decodeURIComponent(path)}`);
    if (await file.exists()) return new Response(file);
    return new Response('Not found', { status: 404 });
  },
});

console.log(`Ecos do Eclipse Anil at http://localhost:${server.port}/`);
