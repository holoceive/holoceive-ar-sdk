# Web example: npm and Vite

```bash
holoceive init                  # writes your development key (and --object / --target ids) to .env
npm install
npm run dev                     # http://localhost:5173, cross-origin isolated
```

Without the command-line tool, copy `.env.example` to `.env` and fill it in.

`vite.config.ts` sends `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`
for `dev` and `preview`, so the page is cross-origin isolated and the SDK runs its threaded engine. The headers are
optional: without them the SDK runs the single-thread engine, with the same API and results. To get the threaded
engine in production, send the same two headers with the HTML page. `ar.state().engine` says which one runs.
