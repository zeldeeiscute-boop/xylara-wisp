import { createServer } from "node:http";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

// Comma-separated list of sites allowed to use this server, e.g.
//   ALLOWED_ORIGINS=https://mys.view.miinideck.com
// Leave empty to allow any website (anyone who finds the URL could then use it).
const allowed = (process.env.ALLOWED_ORIGINS || "")
  .split(",").map(s => s.trim().replace(/\/+$/, "")).filter(Boolean);

wisp.options.dns_method = "resolve";
wisp.options.dns_servers = ["1.1.1.3", "1.0.0.3", "94.140.14.14", "94.140.15.15"];
wisp.options.dns_result_order = "ipv4first";
// Private/loopback addresses stay blocked (wisp-js default) so nobody can reach this host's internal network.

const server = createServer((req, res) => {
  // health check for the host (and a quick "is it up?" test in a browser)
  res.writeHead(200, { "content-type": "text/plain" });
  res.end("Xylara Wisp server is running. Connect to /wisp/ with a Wisp client.\n");
});

server.on("upgrade", (req, socket, head) => {
  const origin = (req.headers.origin || "").replace(/\/+$/, "");
  if (allowed.length && !allowed.includes(origin)) {
    socket.write("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
    socket.destroy();
    return;
  }
  if (!/^\/wisp\/?/.test(req.url || "")) { socket.destroy(); return; }
  wisp.routeRequest(req, socket, head);
});

const port = parseInt(process.env.PORT || "3000", 10);
server.listen({ port, host: "0.0.0.0" }, () => {
  console.log(`Wisp server listening on :${port} (path /wisp/)`);
  console.log(allowed.length ? `Allowed origins: ${allowed.join(", ")}` : "Allowed origins: ANY (set ALLOWED_ORIGINS to restrict)");
});

for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => { server.close(); process.exit(0); });
