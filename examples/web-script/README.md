# Web example: script tag, no bundler

1. In [`index.html`](index.html), replace `YOUR_DEVELOPMENT_KEY` (from the dashboard or `holoceive keys dev`) and `YOUR_OBJECT_ID` (from
   `holoceive objects add model.glb`); set `IMAGE_TARGET_ID` or `COLLECTION_ID` to track a registered image target or
   a collection.
2. Run `node serve.mjs` and open http://localhost:8080/ in the browser on the same computer (it uses the webcam).
   A phone cannot open the camera on this server: the browser allows the camera only on HTTPS pages (or on localhost
   of the device itself). For a phone, put the page on an HTTPS address (your own HTTPS server or a tunnel that gives
   the local server a public `https://` address), or use the Vite example's `npm run dev:phone`
   ([`examples/web-vite`](../web-vite/README.md)).

The import map loads the package's two modules, `holoceive_sdk.js` and `holoceive_three.js`, from the npm package on
a CDN (the files are at the package root; a copy of them on your own origin works the same). `initialize` then loads
the tracking engine from Holoceive's engine host. `createCameraLoop` (from `@holoceive/sdk/three`, which does not need
three.js) opens the back camera, passes every frame to `ar.processFrame` and estimates the intrinsics with the SDK's
rule: focal length 0.77 x the frame's long side.

`serve.mjs` sends `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`, so the
page is cross-origin isolated and the SDK runs its threaded engine. The headers are optional: without them the SDK
runs the single-thread engine with the same API and results.

The development key works in any app and on any web address without registering anything, shows a diagonal
development watermark across the view and finds objects for free up to 100 times a day. Do not use it on a site
released to the public: register the site's host (`holoceive apps add web <host>`) and use its production key.
