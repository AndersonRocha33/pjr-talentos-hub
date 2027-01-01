import app from "../dist/server/server.js";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const host = "http://127.0.0.1:4173";
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, host);
    if (req.method !== "GET" || url.origin !== host) {
      res.writeHead(403).end();
      return;
    }
    if (/^\/assets\/[\w.-]+\.(css|js|jpg)$/.test(url.pathname)) {
      const file = await readFile("dist/client" + url.pathname);
      res
        .writeHead(200, {
          "Content-Type": url.pathname.endsWith(".jpg")
            ? "image/jpeg"
            : url.pathname.endsWith("js")
              ? "text/javascript"
              : "text/css",
        })
        .end(file);
      return;
    }
    const r = await app.fetch(new Request(url, { headers: req.headers }));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch {
    res.writeHead(500).end();
  }
}).listen(4173, "127.0.0.1");
