import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pipeline } from "node:stream";
import { createGzip } from "node:zlib";

const root = resolve("out");
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

await stat(resolve(root, "index.html"));

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let file;
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    file = resolve(root, `.${pathname}`);
    if ((file !== root && !file.startsWith(root + sep)) || pathname.includes("\0")) {
      response.writeHead(400).end();
      return;
    }
  } catch {
    response.writeHead(400).end();
    return;
  }

  let status = 200;
  try {
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    if (!(await stat(file)).isFile()) throw new Error("Expected a file");
  } catch {
    file = resolve(root, "404.html");
    status = 404;
  }

  const contentType = types[extname(file)] ?? "application/octet-stream";
  const compressible = /^(text\/|application\/(json|xml))/.test(contentType);
  const acceptsGzip = request.headers["accept-encoding"]?.split(",").some((encoding) => {
    const [name, quality = "q=1"] = encoding
      .trim()
      .toLowerCase()
      .split(/\s*;\s*/);
    return name === "gzip" && Number(quality.replace(/^q=/, "")) > 0;
  });
  const gzip = compressible && acceptsGzip;
  const headers = { "Content-Type": contentType };
  if (compressible) headers.Vary = "Accept-Encoding";
  if (gzip) headers["Content-Encoding"] = "gzip";
  response.writeHead(status, headers);

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  const source = createReadStream(file);
  const streams = gzip ? [source, createGzip(), response] : [source, response];
  pipeline(streams, () => {});
}).listen(port, "127.0.0.1", () => {
  console.log(`Static preview at http://127.0.0.1:${port}`);
});
