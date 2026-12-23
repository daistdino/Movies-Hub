import { Client, Databases, ID, Query } from "appwrite";
import { FALLBACK_TRENDING } from "./data/fallbackMovies";
import { resolveRawImageUrl } from "./utils/media";

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;
const LOCAL_COUNTS_KEY = "movies-hub-search-counts";

const isAppwriteConfigured = Boolean(
    PROJECT_ID && DATABASE_ID && COLLECTION_ID
);

const database = isAppwriteConfigured
    ? new Databases(
          new Client()
              .setEndpoint("https://cloud.appwrite.io/v1")
              .setProject(PROJECT_ID)
      )
    : null;

export { isAppwriteConfigured };

const toNumericMovieId = (rawId) => {
    if (typeof rawId === "number" && Number.isFinite(rawId)) {
        return Math.trunc(rawId);
    }
    return parseInt(String(rawId ?? "").replace(/\D/g, ""), 10) || 0;
};

const readLocalCounts = () => {
    try {
        const raw = window.localStorage.getItem(LOCAL_COUNTS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" && !Array.isArray(parsed)
            ? parsed
            : {};
    } catch {
        return {};
    }
};

const writeLocalCounts = (counts) => {
    try {
        window.localStorage.setItem(LOCAL_COUNTS_KEY, JSON.stringify(counts));
        return true;
    } catch {
        return false;
    }
};

export const updateSearchCount = async (searchTerm, movie) => {
    const rawTerm = searchTerm?.trim();
    const key = rawTerm?.toLowerCase();
    if (!key || !movie?.id) return false;

    const movieId = toNumericMovieId(movie.id);
    const title = movie.title || rawTerm;
    const posterUrl =
        resolveRawImageUrl(
            movie.poster_url || movie.poster_path || movie.full_poster_url,
            "card"
        ) || "/no-movie.png";

    if (!database) {
        const counts = readLocalCounts();
        const existing = counts[key];
        counts[key] = {
            count: (Number(existing?.count) || 0) + 1,
            movie_id: movieId,
            title,
            poster_url: posterUrl,
            movie
        };
        return writeLocalCounts(counts);
    }

    try {
        const result = await database.listDocuments(
            DATABASE_ID,
            COLLECTION_ID,
            [Query.equal("searchTerm", key), Query.limit(1)]
        );

        if (result.documents.length > 0) {
            const doc = result.documents[0];

            await database.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {
                count: (doc.count || 0) + 1,
                movie_id: movieId,
                title,
                poster_url: posterUrl
            });
        } else {
            await database.createDocument(
                DATABASE_ID,
                COLLECTION_ID,
                ID.unique(),
                {
                    searchTerm: key,
                    count: 1,
                    movie_id: movieId,
                    title,
                    poster_url: posterUrl
                }
            );
        }
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
};

export const getTrendingMovies = async () => {
    if (!database) {
        const counts = readLocalCounts();
        const localEntries = Object.entries(counts)
            .filter(([, entry]) => entry && Number(entry.count) > 0)
            .sort(([, a], [, b]) => (Number(b.count) || 0) - (Number(a.count) || 0))
            .slice(0, 5)
            .map(([key, entry]) => ({
                $id: `local-${key}`,
                movie_id: entry.movie_id,
                title: entry.title || key,
                poster_url: entry.poster_url || "/no-movie.png",
                movie: entry.movie,
                count: Number(entry.count) || 1
            }));

        const seenIds = new Set(localEntries.map((item) => item.movie_id));
        const combined = [...localEntries];

        for (const fallback of FALLBACK_TRENDING) {
            if (combined.length >= 5) break;
            if (!seenIds.has(fallback.movie_id)) {
                seenIds.add(fallback.movie_id);
                combined.push(fallback);
            }
        }

        return combined;
    }

    try {
        const result = await database.listDocuments(
            DATABASE_ID,
            COLLECTION_ID,
            [Query.limit(5), Query.orderDesc("count")]
        );

        return Array.isArray(result?.documents) ? result.documents : [];
    } catch (error) {
        console.error(error);
        return [];
    }
};
