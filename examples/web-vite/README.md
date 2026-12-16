# Web example: npm and Vite

```bash
holoceive init                  # writes your development key (and --object / --target ids) to .env
npm install
```

Without the command-line tool, copy `.env.example` to `.env` and fill it in.

**On this computer (webcam):** `npm run dev` and open http://localhost:5173 in the browser on the same computer.

**On a phone:** the browser opens the camera only on a secure page (HTTPS, or localhost on the device itself).

1. `npm run dev:phone` serves the example over HTTPS with a self-signed certificate on every network address of this
   computer and prints them (`Network: https://192.168.x.x:5173/`).
2. Connect the phone to the same network and open that `Network` address.
3. The phone warns that the certificate is not trusted (it was made on this computer): accept it to continue
   (Chrome: Advanced > Proceed; Safari: Show Details > visit this website). Then allow the camera.

Alternative: a tunnel that gives the local server a public `https://` address; then no certificate warning appears.

`vite.config.ts` sends `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`
for `dev`, `dev:phone` and `preview`, so the page is cross-origin isolated and the SDK runs its threaded engine. The
headers are optional: without them the SDK runs the single-thread engine, with the same API and results. To get the
threaded engine in production, send the same two headers with the HTML page. `ar.state().engine` says which one runs.
