import { GENRES, SHOWCASE_MOVIES, SHOWCASE_SHEET_URL } from "./showcaseData";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export const hasLiveTmdb = Boolean(API_KEY);

export const posterUrl = (path, size = "w500") =>
    path ? `${IMAGE_BASE_URL}/${size}${path}` : "/no-movie.png";

export const backdropUrl = (path, size = "w1280") =>
    path ? `${IMAGE_BASE_URL}/${size}${path}` : null;

export const yearOf = (date) => (date ? date.split("-")[0] : "N/A");

export const ratingOf = (vote) => (typeof vote === "number" && vote > 0 ? vote.toFixed(1) : "N/A");

let sheetPreloaded = false;
export const preloadShowcaseSheet = () => {
    if (sheetPreloaded || typeof Image === "undefined") return;
    sheetPreloaded = true;
    const img = new Image();
    img.src = SHOWCASE_SHEET_URL;
};

const filterShowcase = ({ query = "", genre = "all", sort = "popular" }) => {
    const q = query.trim().toLowerCase();
    const genreEntry = GENRES.find((g) => g.id === genre);

    let list = SHOWCASE_MOVIES.filter((movie) => {
        const matchesQuery =
            !q ||
            movie.title.toLowerCase().includes(q) ||
            movie.original_title?.toLowerCase().includes(q) ||
            movie.genre?.toLowerCase().includes(q) ||
            movie.overview?.toLowerCase().includes(q);
        const matchesGenre =
            !genreEntry?.tmdbId || movie.genre_ids?.includes(genreEntry.tmdbId);
        return matchesQuery && matchesGenre;
    });

    list = [...list].sort((a, b) =>
        sort === "rating"
            ? (b.vote_average ?? 0) - (a.vote_average ?? 0)
            : (b.popularity ?? 0) - (a.popularity ?? 0)
    );

    return list;
};

/**
 * Fetches live TMDB films when `VITE_TMDB_API_KEY` is present, or filters the
 * built-in 12-film showcase archive so the UI works out of the box.
 */
export const fetchMovies = async ({ query = "", genre = "all", sort = "popular", signal } = {}) => {
    if (!hasLiveTmdb) {
        preloadShowcaseSheet();
        return { movies: filterShowcase({ query, genre, sort }), source: "showcase" };
    }

    const genreEntry = GENRES.find((g) => g.id === genre);
    const sortParam =
        sort === "rating" ? "vote_average.desc&vote_count.gte=200" : "popularity.desc";
    const genreParam = genreEntry?.tmdbId ? `&with_genres=${genreEntry.tmdbId}` : "";

    const trimmedKey = API_KEY.trim();
    const isV3Key = /^[a-f0-9]{32}$/i.test(trimmedKey);
    const baseEndpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_BASE_URL}/discover/movie?sort_by=${sortParam}${genreParam}`;
    const endpoint = isV3Key
        ? `${baseEndpoint}&api_key=${encodeURIComponent(trimmedKey)}`
        : baseEndpoint;

    const headers = { accept: "application/json" };
    if (!isV3Key) {
        headers.authorization = trimmedKey.startsWith("Bearer ")
            ? trimmedKey
            : `Bearer ${trimmedKey}`;
    }

    const response = await fetch(endpoint, {
        method: "GET",
        signal,
        headers
    });

    if (!response.ok) {
        throw new Error("TMDB didn't answer. Check VITE_TMDB_API_KEY or try again shortly.");
    }

    const data = await response.json();
    let results = data.results ?? [];

    if (query && genreEntry?.tmdbId) {
        results = results.filter((m) => m.genre_ids?.includes(genreEntry.tmdbId));
    }
    if (query && sort === "rating") {
        results = [...results].sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0));
    }

    return { movies: results, source: "tmdb" };
};
