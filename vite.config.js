import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import {
    handleDetails,
    handleImageProxy,
    handleSearch
} from "./server/api-handlers.js";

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
