import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Search from "./components/Search";
import MovieCard from "./components/MovieCard";
import MovieSkeleton, { TrendingSkeleton } from "./components/MovieSkeleton";
import MovieDetailModal from "./components/MovieDetailModal";
import {
    getTrendingMovies,
    isAppwriteConfigured,
    updateSearchCount
} from "./appwrite";
import { FALLBACK_MOVIES, FALLBACK_TRENDING } from "./data/fallbackMovies";
import { handleImageError, toProxiedImageUrl } from "./utils/media";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const WATCHLIST_STORAGE_KEY = "movies-hub-watchlist";

const FILTERS = [
    { id: "all", label: "All" },
    { id: "top-rated", label: "Top Rated" },
    { id: "recent", label: "Recent" },
    { id: "watchlist", label: "Watchlist" }
];

const readStoredWatchlist = () => {
    try {
        const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const normalizeTmdbItem = (item) => {
    const mediaType = item.media_type || (item.name && !item.title ? "tv" : "movie");
    if (mediaType === "person") {
        const knownFor = Array.isArray(item.known_for)
            ? item.known_for
                  .map((k) => k.title || k.name)
                  .filter(Boolean)
                  .slice(0, 2)
                  .join(", ")
            : "";
        return {
            id: `person-${item.id}`,
            title: item.name || "Unknown",
            media_type: "person",
            poster_path: item.profile_path || "",
            poster_url: "",
            full_poster_url: "",
            release_date: "",
            original_language: "",
            vote_average: null,
            subtitle: knownFor
                ? `${item.known_for_department || "Person"}, ${knownFor}`
                : item.known_for_department || "Person",
            overview: ""
        };
    }

    return {
        ...item,
        title: item.title || item.name || "Untitled",
        media_type: mediaType,
        release_date: item.release_date || item.first_air_date || "",
        poster_path: item.poster_path || "",
        poster_url: "",
        full_poster_url: ""
    };
};

const App = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [errorMessage, setErrorMessage] = useState("");
    const [movieList, setMovieList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isTrendingLoading, setIsTrendingLoading] = useState(true);
    const [trendingMovies, setTrendingMovies] = useState([]);
    const [watchlist, setWatchlist] = useState(readStoredWatchlist);
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // One-shot initial entrance wave: never replay on search or filter switches
    const hasLoadedOnceRef = useRef(false);
    const [animateInitialGrid, setAnimateInitialGrid] = useState(false);

    useEffect(() => {
        try {
            window.localStorage.setItem(
                WATCHLIST_STORAGE_KEY,
                JSON.stringify(watchlist)
            );
        } catch {
            // Ignore storage quota or privacy-mode errors
        }
    }, [watchlist]);

    const watchlistIds = useMemo(
        () => new Set(watchlist.map((movie) => movie.id)),
        [watchlist]
    );

    const handleToggleWatchlist = useCallback((movie) => {
        if (!movie?.id) return;
        setWatchlist((prev) => {
            const exists = prev.some((item) => item.id === movie.id);
            if (exists) {
                return prev.filter((item) => item.id !== movie.id);
            }
            return [movie, ...prev];
        });
    }, []);

    const handleSelectMovie = useCallback((movie) => {
        if (!movie) return;
        setSelectedMovie(movie);
        setIsModalOpen(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
    }, []);

    const handleSearchQuery = useCallback((nextQuery) => {
        setActiveFilter("all");
        setSearchTerm(nextQuery);
    }, []);

    const fetchLiveFallbackSearch = useCallback(async (query, signal) => {
        const res = await fetch(
            `/api/search?q=${encodeURIComponent(query)}`,
            { signal }
        );
        if (!res.ok) {
            throw new Error("Live search failed");
        }
        const data = await res.json();
        return Array.isArray(data?.results) ? data.results : [];
    }, []);

    const fetchMovies = useCallback(
        async (query = "", signal) => {
            const trimmed = query.trim();
            setIsLoading(true);
            setErrorMessage("");

            const finishLoad = (results) => {
                setMovieList(results);
                if (!hasLoadedOnceRef.current) {
                    hasLoadedOnceRef.current = true;
                    setAnimateInitialGrid(true);
                } else {
                    setAnimateInitialGrid(false);
                }
            };

            if (!API_KEY) {
                if (!trimmed) {
                    finishLoad(FALLBACK_MOVIES);
                    setIsLoading(false);
                    return;
                }

                try {
                    const liveResults = await fetchLiveFallbackSearch(
                        trimmed,
                        signal
                    );
                    if (!signal?.aborted) {
                        finishLoad(liveResults);
                    }
                } catch (error) {
                    if (error.name === "AbortError") return;
                    const q = trimmed.toLowerCase();
                    finishLoad(
                        FALLBACK_MOVIES.filter((movie) =>
                            movie.title.toLowerCase().includes(q)
                        )
                    );
                } finally {
                    if (!signal?.aborted) {
                        setIsLoading(false);
                    }
                }
                return;
            }

            try {
                const endpoint = trimmed
                    ? `${API_BASE_URL}/search/multi?query=${encodeURIComponent(
                          trimmed
                      )}`
                    : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

                const response = await fetch(endpoint, {
                    method: "GET",
                    headers: {
                        accept: "application/json",
                        authorization: `Bearer ${API_KEY}`
                    },
                    signal
                });

                if (response.status === 401) {
                    if (!trimmed) {
                        finishLoad(FALLBACK_MOVIES);
                    } else {
                        const liveResults = await fetchLiveFallbackSearch(
                            trimmed,
                            signal
                        );
                        finishLoad(liveResults);
                    }
                    return;
                }

                if (!response.ok) {
                    throw new Error("Failed to fetch movies");
                }

                const data = await response.json();

                if (data.status_code || !Array.isArray(data.results)) {
                    setErrorMessage(
                        data.status_message || "Failed to fetch movies."
                    );
                    finishLoad([]);
                    return;
                }

                const normalized = data.results.map(normalizeTmdbItem);
                finishLoad(normalized);

                if (trimmed && normalized.length > 0) {
                    await updateSearchCount(trimmed, normalized[0]);
                }
            } catch (error) {
                if (error.name === "AbortError") return;
                console.error(`Error fetching movies: ${error}`);
                setErrorMessage(
                    "Error fetching movies. Please try again later."
                );
            } finally {
                if (!signal?.aborted) {
                    setIsLoading(false);
                }
            }
        },
        [fetchLiveFallbackSearch]
    );

    useEffect(() => {
        let cancelled = false;

        const loadTrending = async () => {
            setIsTrendingLoading(true);
            if (!isAppwriteConfigured) {
                if (!cancelled) {
                    setTrendingMovies(FALLBACK_TRENDING);
                    setIsTrendingLoading(false);
                }
                return;
            }

            const movies = await getTrendingMovies();
            if (!cancelled) {
                setTrendingMovies(
                    movies.length > 0 ? movies : FALLBACK_TRENDING
                );
                setIsTrendingLoading(false);
            }
        };

        loadTrending();
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const delay = searchTerm ? 320 : 0;

        const timer = setTimeout(() => {
            fetchMovies(searchTerm, controller.signal);
        }, delay);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchTerm, fetchMovies]);

    const filterCounts = useMemo(() => {
        const topRatedCount = movieList.filter(
            (m) => Number(m.vote_average) >= 8
        ).length;
        const recentCount = movieList.filter((m) => {
            const year = Number(String(m.release_date || "").split("-")[0]);
            return year >= 2020;
        }).length;

        return {
            all: movieList.length,
            "top-rated": topRatedCount,
            recent: recentCount,
            watchlist: watchlist.length
        };
    }, [movieList, watchlist]);

    const visibleMovies = useMemo(() => {
        if (activeFilter === "watchlist") {
            const q = searchTerm.trim().toLowerCase();
            if (!q) return watchlist;
            return watchlist.filter((movie) =>
                movie.title.toLowerCase().includes(q)
            );
        }
        if (activeFilter === "top-rated") {
            return movieList.filter((m) => Number(m.vote_average) >= 8);
        }
        if (activeFilter === "recent") {
            return movieList.filter((m) => {
                const year = Number(String(m.release_date || "").split("-")[0]);
                return year >= 2020;
            });
        }
        return movieList;
    }, [activeFilter, movieList, searchTerm, watchlist]);

    const sectionTitle =
        activeFilter === "watchlist"
            ? "Watchlist"
            : activeFilter === "top-rated"
              ? "Top Rated"
              : activeFilter === "recent"
                ? "Recent Releases"
                : searchTerm.trim()
                  ? `Results for "${searchTerm.trim()}"`
                  : "Popular";

    const resolveTrendingMovie = (item) => {
        if (item.movie) return item.movie;
        const fromList = movieList.find((m) => m.id === item.movie_id);
        if (fromList) return fromList;
        return {
            id: item.movie_id || item.$id,
            title: item.title || item.searchTerm || "Trending Movie",
            poster_url: item.poster_url || "",
            poster_path: "",
            original_language: "",
            release_date: "",
            vote_average: null,
            overview: ""
        };
    };

    return (
        <main>
            <div className="pattern" aria-hidden="true" />
            <div className="wrapper">
                <header>
                    <div className="hero-lead">
                        <img
                            src="/hero.png"
                            width={943}
                            height={564}
                            alt="Movies Hub Featured Posters"
                        />
                        <h1>
                            Find <span className="text-gradient">Movies</span>{" "}
                            You&apos;ll Enjoy Without the Hassle
                        </h1>
                    </div>
                    <div className="hero-support">
                        <Search
                            searchTerm={searchTerm}
                            setSearchTerm={setSearchTerm}
                            isModalOpen={isModalOpen}
                        />
                        <div
                            className="filter-bar"
                            role="tablist"
                            aria-label="Filter movies"
                        >
                            {FILTERS.map((filter) => {
                                const isActive = activeFilter === filter.id;
                                return (
                                    <button
                                        key={filter.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        data-active={
                                            isActive ? "true" : "false"
                                        }
                                        className="chip"
                                        onClick={() =>
                                            setActiveFilter(filter.id)
                                        }
                                    >
                                        <span>{filter.label}</span>
                                        <span className="chip-count">
                                            {filterCounts[filter.id]}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </header>

                {isTrendingLoading ? (
                    <TrendingSkeleton />
                ) : (
                    trendingMovies.length > 0 && (
                        <section className="trending">
                            <h2>Trending</h2>
                            <ul>
                                {trendingMovies.map((movie, index) => {
                                    const rawTrendingPoster =
                                        movie.poster_url || "";
                                    return (
                                        <li key={movie.$id}>
                                            <p aria-hidden="true">
                                                {index + 1}
                                            </p>
                                            <button
                                                type="button"
                                                className="trending-trigger"
                                                aria-label={`View details for ${movie.title || movie.searchTerm || "trending movie"}`}
                                                onClick={() =>
                                                    handleSelectMovie(
                                                        resolveTrendingMovie(
                                                            movie
                                                        )
                                                    )
                                                }
                                            >
                                                <img
                                                    src={toProxiedImageUrl(
                                                        rawTrendingPoster,
                                                        "card"
                                                    )}
                                                    width={127}
                                                    height={163}
                                                    alt={
                                                        movie.title ||
                                                        movie.searchTerm ||
                                                        "Trending movie"
                                                    }
                                                    onError={(event) =>
                                                        handleImageError(
                                                            event,
                                                            rawTrendingPoster,
                                                            "card"
                                                        )
                                                    }
                                                />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )
                )}

                <section className="all-movies">
                    <div className="flex items-baseline justify-between gap-4">
                        <h2>{sectionTitle}</h2>
                        {!isLoading && (
                            <p className="text-sm text-light-200 tabular-nums">
                                {visibleMovies.length}{" "}
                                {visibleMovies.length === 1
                                    ? "result"
                                    : "results"}
                            </p>
                        )}
                    </div>

                    {isLoading && activeFilter !== "watchlist" ? (
                        <MovieSkeleton />
                    ) : errorMessage && activeFilter !== "watchlist" ? (
                        <p role="alert" className="text-red-400">
                            {errorMessage}
                        </p>
                    ) : visibleMovies.length === 0 ? (
                        <p className="text-light-200/80">
                            {activeFilter === "watchlist"
                                ? "Your watchlist is empty. Save any movie or actor to keep track of it here."
                                : "No results found. Try a different title or actor name."}
                        </p>
                    ) : (
                        <ul>
                            {visibleMovies.map((movie, index) => (
                                <MovieCard
                                    key={movie.id}
                                    movie={movie}
                                    index={index}
                                    animateEntrance={animateInitialGrid}
                                    isSaved={watchlistIds.has(movie.id)}
                                    onSelect={handleSelectMovie}
                                    onToggleWatchlist={handleToggleWatchlist}
                                />
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <MovieDetailModal
                movie={selectedMovie}
                isOpen={isModalOpen}
                isSaved={
                    selectedMovie ? watchlistIds.has(selectedMovie.id) : false
                }
                onClose={handleCloseModal}
                onToggleWatchlist={handleToggleWatchlist}
                onSearchQuery={handleSearchQuery}
            />
        </main>
    );
};

export default App;
