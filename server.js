import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "dist");
const PORT = Number(process.env.PORT) || 8080;

const MIME = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".woff": "font/woff",
    ".woff2": "font/woff2"
};

const sendFile = (res, filePath, cacheControl) => {
    const ext = extname(filePath).toLowerCase();
    res.writeHead(200, {
        "Cache-Control": cacheControl,
        "Content-Type": MIME[ext] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff"
    });
    createReadStream(filePath).pipe(res);
};

createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405).end();
        return;
    }

    const pathname = decodeURIComponent((req.url || "/").split("?")[0]);
    const safeRel = normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "");
    const candidate = join(ROOT, safeRel);

    if (
        candidate.startsWith(ROOT) &&
        existsSync(candidate) &&
        statSync(candidate).isFile()
    ) {
        const cache = pathname.startsWith("/assets/")
            ? "public, max-age=31536000, immutable"
            : "public, max-age=300";
        sendFile(res, candidate, cache);
        return;
    }

    const indexHtml = join(ROOT, "index.html");
    if (existsSync(indexHtml)) {
        sendFile(res, indexHtml, "no-cache");
        return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Build output missing. Run `npm run build` first.");
}).listen(PORT, "0.0.0.0", () => {
    console.log(`Movies Hub listening on port ${PORT}`);
});
