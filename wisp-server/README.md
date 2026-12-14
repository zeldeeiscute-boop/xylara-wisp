# Xylara Wisp server

Xylara (the proxy bundled in ItHost at `/ithost/xylara/`) can't fetch websites by itself. It asks this small
server to do it. ItHost is a static site, so this has to run somewhere else. Free options below.

## Deploy on Render (free)

1. Put this folder in a GitHub repo (the repo root should contain `server.js`, `Dockerfile`, `render.yaml`).
2. On render.com: **New +** -> **Blueprint** -> pick that repo -> **Apply**. (Or **New +** -> **Web Service** -> Runtime: Docker.)
3. When it's live you get a URL like `https://xylara-wisp.onrender.com`. Opening it should say "Xylara Wisp server is running."
4. Your Wisp address is that URL with `wss://` and `/wisp/` on the end: `wss://xylara-wisp.onrender.com/wisp/`
5. Put it in `ithost/xylara/config.js` (`wisp: "wss://xylara-wisp.onrender.com/wisp/"`), re-upload ItHost, done.
   (Or, without re-uploading: Xylara -> Settings -> Wisp Server -> Custom, paste it.)

Free web services on Render go to sleep after a while of no traffic, so the first page after a break can take ~30-60 s.
Other hosts that run a Docker/Node app with websockets work too (Fly.io, Koyeb, a VPS...). Run: `npm install && npm start`.

## Lock it to your site

`ALLOWED_ORIGINS` (already set in `render.yaml` to `https://mys.view.miinideck.com`) makes the server refuse
connections from any other website. Change it if ItHost lives at a different address. Several are comma-separated.

## Local test

    npm install
    PORT=3000 npm start      # ws://localhost:3000/wisp/

Private and loopback addresses (127.0.0.1, 192.168.x.x ...) are blocked on purpose.
