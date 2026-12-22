import { Client, Databases, ID, Query } from "appwrite";

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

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

export const updateSearchCount = async (searchTerm, movie) => {
    const normalizedTerm = searchTerm?.trim();
    if (!database || !normalizedTerm || !movie?.id) return;

    try {
        const result = await database.listDocuments(
            DATABASE_ID,
            COLLECTION_ID,
            [Query.equal("searchTerm", normalizedTerm)]
        );

        if (result.documents.length > 0) {
            const doc = result.documents[0];

            await database.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {
                count: doc.count + 1
            });
        } else {
            await database.createDocument(
                DATABASE_ID,
                COLLECTION_ID,
                ID.unique(),
                {
                    searchTerm: normalizedTerm,
                    count: 1,
                    movie_id: movie.id,
                    title: movie.title || normalizedTerm,
                    poster_url: movie.poster_path
                        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                        : "/no-movie.png"
                }
            );
        }
    } catch (error) {
        console.error(error);
    }
};

export const getTrendingMovies = async () => {
    if (!database) return [];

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
