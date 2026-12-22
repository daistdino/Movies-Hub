import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const ALLOWED_IMAGE_HOSTS = new Set([
    "image.tmdb.org",
    "m.media-amazon.com",
    "upload.wikimedia.org"
]);

const REQUEST_HEADERS = {
    "User-Agent": "MoviesHubPreview/1.0"
};

const sendJson = (res, status, payload) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(payload));
};

const handleImageProxy = async (urlObj, res) => {
    const rawTarget = urlObj.searchParams.get("url");
    if (!rawTarget) {
        return sendJson(res, 400, { error: "Missing url parameter" });
    }

    let parsed;
    try {
        parsed = new URL(rawTarget);
    } catch {
        return sendJson(res, 400, { error: "Invalid url parameter" });
    }

    if (
        parsed.protocol !== "https:" ||
        !ALLOWED_IMAGE_HOSTS.has(parsed.hostname)
    ) {
        return sendJson(res, 400, { error: "Disallowed image host" });
    }

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const upstream = await fetch(parsed.toString(), {
            headers: REQUEST_HEADERS,
            signal: controller.signal
        }).finally(() => clearTimeout(timer));

        if (!upstream.ok) {
            res.statusCode = 404;
            res.end();
            return;
        }

        const contentType =
            upstream.headers.get("content-type") || "image/jpeg";
        const bytes = new Uint8Array(await upstream.arrayBuffer());

        res.statusCode = 200;
        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "public, max-age=86400");
        res.setHeader("Content-Length", bytes.byteLength);
        res.end(bytes);
    } catch {
        res.statusCode = 502;
        res.end();
    }
};

const resizeAmazonImage = (imageUrl, width) => {
    if (!imageUrl || typeof imageUrl !== "string") return "";
    if (!imageUrl.includes("m.media-amazon.com")) return imageUrl;
    return imageUrl.replace(/\._V1_.*\.jpg$/i, `._V1_QL85_UX${width}_.jpg`);
};

const handleSearch = async (urlObj, res) => {
    const query = (urlObj.searchParams.get("q") || "").trim();
    if (!query) {
        return sendJson(res, 200, { results: [] });
    }

    const endpoint = `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(
        query.toLowerCase()
    )}.json`;

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);
        const upstream = await fetch(endpoint, {
            headers: REQUEST_HEADERS,
            signal: controller.signal
        }).finally(() => clearTimeout(timer));

        if (!upstream.ok) {
            return sendJson(res, 502, { error: "Upstream search failed" });
        }

        const data = await upstream.json();
        const items = Array.isArray(data?.d) ? data.d : [];

        const results = items
            .filter((item) => {
                const id = String(item?.id || "");
                return id.startsWith("tt") || id.startsWith("nm");
            })
            .map((item) => {
                const id = String(item.id);
                const isPerson = id.startsWith("nm");
                const rawImg = item?.i?.imageUrl || "";

                return {
                    id,
                    title: item.l || "Untitled",
                    media_type: isPerson ? "person" : item.qid || "movie",
                    release_date: item.y ? String(item.y) : "",
                    subtitle: item.s || "",
                    known_for: item.s || "",
                    poster_url: rawImg ? resizeAmazonImage(rawImg, 600) : "",
                    full_poster_url: rawImg
                        ? resizeAmazonImage(rawImg, 1200)
                        : "",
                    poster_path: "",
                    vote_average: null,
                    original_language: "",
                    overview: ""
                };
            });

        return sendJson(res, 200, { results });
    } catch {
        return sendJson(res, 502, { error: "Search request timed out" });
    }
};

const handleDetails = async (urlObj, res) => {
    const title = (urlObj.searchParams.get("title") || "").trim();
    const year = (urlObj.searchParams.get("year") || "").trim();
    const type = (urlObj.searchParams.get("type") || "movie").trim();

    if (!title) {
        return sendJson(res, 400, { error: "Missing title parameter" });
    }

    const searchSuffix =
        type === "person"
            ? ""
            : type === "tvSeries" || type === "tvMiniSeries"
              ? `${year ? ` ${year}` : ""} series`
              : `${year ? ` ${year}` : ""} film`;
    const searchQuery = `${title} ${searchSuffix}`.trim();

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4500);

        const searchRes = await fetch(
            `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
                searchQuery
            )}&format=json&srlimit=1`,
            { headers: REQUEST_HEADERS, signal: controller.signal }
        );

        if (!searchRes.ok) {
            clearTimeout(timer);
            return sendJson(res, 200, { overview: "", thumbnail: "" });
        }

        const searchData = await searchRes.json();
        const pageTitle = searchData?.query?.search?.[0]?.title;
        if (!pageTitle) {
            clearTimeout(timer);
            return sendJson(res, 200, { overview: "", thumbnail: "" });
        }

        const summaryRes = await fetch(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
                pageTitle.replace(/ /g, "_")
            )}`,
            { headers: REQUEST_HEADERS, signal: controller.signal }
        ).finally(() => clearTimeout(timer));

        if (!summaryRes.ok) {
            return sendJson(res, 200, { overview: "", thumbnail: "" });
        }

        const summary = await summaryRes.json();
        return sendJson(res, 200, {
            overview: summary?.extract || "",
            extractHtml: summary?.extract_html || "",
            thumbnail: summary?.originalimage?.source || summary?.thumbnail?.source || ""
        });
    } catch {
        return sendJson(res, 200, { overview: "", thumbnail: "" });
    }
};

const apiMiddleware = async (req, res, next) => {
    if (!req.url || !req.url.startsWith("/api/")) {
        return next();
    }

    const urlObj = new URL(req.url, "http://localhost");
    if (urlObj.pathname === "/api/image") {
        return handleImageProxy(urlObj, res);
    }
    if (urlObj.pathname === "/api/search") {
        return handleSearch(urlObj, res);
    }
    if (urlObj.pathname === "/api/details") {
        return handleDetails(urlObj, res);
    }

    return next();
};

const moviesHubApiPlugin = () => ({
    name: "movies-hub-api-proxy",
    configureServer(server) {
        server.middlewares.use(apiMiddleware);
    },
    configurePreviewServer(server) {
        server.middlewares.use(apiMiddleware);
    }
});

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss(), moviesHubApiPlugin()],
    server: {
        host: "0.0.0.0",
        port: 5173,
        allowedHosts: true
    },
    preview: {
        host: "0.0.0.0",
        allowedHosts: true
    }
});
