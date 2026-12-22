const LOCAL_ASSETS = new Set([
    "/no-movie.png",
    "/hero.png",
    "/hero-bg.png",
    "/logo.png",
    "/logo.svg",
    "/search.svg",
    "/star.svg",
    "/vite.svg"
]);

export const resolveRawImageUrl = (rawUrl, size = "card") => {
    if (!rawUrl || typeof rawUrl !== "string") return "";
    if (LOCAL_ASSETS.has(rawUrl)) return rawUrl;

    if (rawUrl.startsWith("https://") || rawUrl.startsWith("http://")) {
        return rawUrl.replace(/^http:\/\//i, "https://");
    }

    if (rawUrl.startsWith("/")) {
        const width = size === "full" ? "w780" : "w500";
        return `https://image.tmdb.org/t/p/${width}${rawUrl}`;
    }

    return "";
};

export const toProxiedImageUrl = (rawUrl, size = "card") => {
    if (!rawUrl || typeof rawUrl !== "string") return "/no-movie.png";
    if (LOCAL_ASSETS.has(rawUrl)) return rawUrl;
    if (rawUrl.startsWith("/api/image?")) return rawUrl;

    const fullUrl = resolveRawImageUrl(rawUrl, size);
    if (!fullUrl) return "/no-movie.png";

    return `/api/image?url=${encodeURIComponent(fullUrl)}`;
};

export const getMovieImageSource = (item, size = "card") => {
    if (!item) return "/no-movie.png";
    const candidate =
        size === "full"
            ? item.full_poster_url || item.poster_url || item.poster_path
            : item.poster_url || item.poster_path || item.full_poster_url;
    return toProxiedImageUrl(candidate, size);
};

export const handleImageError = (event, rawFallbackUrl, size = "card") => {
    const img = event.currentTarget;
    const step = img.dataset.fallbackStep || "";

    if (!step && rawFallbackUrl && img.src.includes("/api/image?")) {
        const directUrl = resolveRawImageUrl(rawFallbackUrl, size);
        if (directUrl && !LOCAL_ASSETS.has(directUrl)) {
            img.dataset.fallbackStep = "direct";
            img.src = directUrl;
            return;
        }
    }

    if (step !== "local") {
        img.dataset.fallbackStep = "local";
        img.src = "/no-movie.png";
    }
};
