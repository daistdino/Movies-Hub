import { useEffect, useMemo, useRef, useState } from "react";
import Search from "./components/Search";
import MovieCard, { MovieCardSkeleton } from "./components/MovieCard";
import CurvedReel from "./components/CurvedReel";
import MovieDialog from "./components/MovieDialog";
import Trending from "./components/Trending";
import { getTrendingMovies, updateSearchCount } from "./appwrite";
import { GENRES, SHOWCASE_MOVIES, SHOWCASE_TRENDING } from "./showcaseData";
import { fetchMovies, hasLiveTmdb, preloadShowcaseSheet } from "./tmdb";

const SHORTLIST_KEY = "movies-hub:shortlist";

const readShortlist = () => {
    try {
        const raw = localStorage.getItem(SHORTLIST_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const App = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [query, setQuery] = useState("");
    const [genre, setGenre] = useState("all");
    const [view, setView] = useState("popular"); // popular | rating | shortlist

    const [movieList, setMovieList] = useState(() => (hasLiveTmdb ? [] : SHOWCASE_MOVIES));
    const [reelMovies, setReelMovies] = useState(() => (hasLiveTmdb ? [] : SHOWCASE_MOVIES));
    const [status, setStatus] = useState(hasLiveTmdb ? "loading" : "ready");
    const [errorMessage, setErrorMessage] = useState("");
    const [trendingMovies, setTrendingMovies] = useState([]);
    const [shortlist, setShortlist] = useState(readShortlist);
    const [selected, setSelected] = useState(null);

    const searchRef = useRef(null);
    const filmsRef = useRef(null);

    useEffect(() => {
        if (!hasLiveTmdb) preloadShowcaseSheet();
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));
        } catch {
            // Storage quota or private mode: keep in-memory state.
        }
    }, [shortlist]);

    // Press "/" anywhere outside an input to jump straight to search.
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
            const tag = e.target?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) return;
            if (document.querySelector("dialog[open]")) return;
            e.preventDefault();
            searchRef.current?.focus();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => setQuery(searchTerm.trim()), hasLiveTmdb ? 450 : 120);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const sortMode = view === "rating" ? "rating" : "popular";

    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            if (hasLiveTmdb) setStatus("loading");
            setErrorMessage("");
            try {
                const { movies } = await fetchMovies({
                    query,
                    genre,
                    sort: sortMode,
                    signal: controller.signal
                });
                setMovieList(movies);
                if (!query && genre === "all") {
                    setReelMovies((prev) =>
                        prev.length
                            ? prev
                            : movies.filter((m) => m.poster_path || m.crop).slice(0, 20)
                    );
                }
                setStatus("ready");
                if (query && movies.length > 0) {
                    updateSearchCount(query, movies[0]);
                }
            } catch (error) {
                if (error.name === "AbortError") return;
                setErrorMessage(error.message);
                setStatus("error");
            }
        })();

        return () => controller.abort();
    }, [query, genre, sortMode]);

    useEffect(() => {
        getTrendingMovies().then((movies) => setTrendingMovies(movies ?? []));
    }, []);

    const savedIds = useMemo(() => new Set(shortlist.map((m) => m.id)), [shortlist]);

    const toggleSave = (movie) => {
        setShortlist((prev) =>
            prev.some((m) => m.id === movie.id)
                ? prev.filter((m) => m.id !== movie.id)
                : [movie, ...prev]
        );
    };

    const displayedMovies = useMemo(() => {
        if (view !== "shortlist") return movieList;
        const q = query.toLowerCase();
        const genreEntry = GENRES.find((g) => g.id === genre);
        return shortlist.filter((movie) => {
            const matchesQuery = !q || movie.title?.toLowerCase().includes(q);
            const matchesGenre =
                !genreEntry?.tmdbId || movie.genre_ids?.includes(genreEntry.tmdbId);
            return matchesQuery && matchesGenre;
        });
    }, [view, movieList, shortlist, query, genre]);

    const trendingItems =
        trendingMovies.length > 0 ? trendingMovies : hasLiveTmdb ? [] : SHOWCASE_TRENDING;

    const scrollToFilms = () =>
        filmsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

    const pickTrending = (term) => {
        setView("popular");
        setGenre("all");
        setSearchTerm(term);
        scrollToFilms();
    };

    const openShortlist = () => {
        setView("shortlist");
        scrollToFilms();
    };

    const surpriseMe = () => {
        const pool = (
            view === "shortlist" && shortlist.length
                ? shortlist
                : displayedMovies.length
                  ? displayedMovies
                  : reelMovies
        ).filter((m) => m.id !== selected?.id);
        const pick = pool[Math.floor(Math.random() * pool.length)] || reelMovies[0];
        if (pick) setSelected(pick);
    };

    const filmsStep = trendingItems.length > 0 ? "02" : "01";
    const ritualStep = trendingItems.length > 0 ? "03" : "02";

    return (
        <>
            <a className="skip-link" href="#films">
                Skip to films
            </a>

            <header className="nav">
                <a href="#top" className="brand" aria-label="Movies Hub, back to top">
                    <img src="/logo.svg" alt="" width={36} height={26} />
                    <span>Movies Hub</span>
                </a>
                <nav aria-label="Primary">
                    <ul>
                        {trendingItems.length > 0 && (
                            <li>
                                <a href="#trending">Trending</a>
                            </li>
                        )}
                        <li>
                            <a href="#films">Catalogue</a>
                        </li>
                        <li>
                            <button type="button" onClick={openShortlist}>
                                Shortlist
                                <sup className="nav-count">{shortlist.length}</sup>
                            </button>
                        </li>
                        <li>
                            <a href="#ritual">How it works</a>
                        </li>
                    </ul>
                </nav>
                <div className="nav-right">
                    <button
                        type="button"
                        className="nav-shortlist-mobile"
                        onClick={openShortlist}
                        aria-label={`Open tonight's shortlist (${shortlist.length} saved)`}
                    >
                        Saved <span className="nav-count">{shortlist.length}</span>
                    </button>
                    <a href="#films" className="btn btn-solid nav-cta">
                        Browse films
                    </a>
                </div>
            </header>

            <main id="top">
                <section className="hero" aria-labelledby="hero-title">
                    <div className="hero-glow" aria-hidden="true" />

                    <p className="badge enter" style={{ "--d": "100ms" }}>
                        <span className="badge-dot" aria-hidden="true" />
                        {hasLiveTmdb
                            ? "Live popularity data from TMDB"
                            : "Curated 12-film screening room · TMDB-ready"}
                    </p>

                    <h1 id="hero-title">
                        <span className="line enter-blur" style={{ "--d": "200ms" }}>
                            Find the film
                        </span>
                        <span className="line enter-blur" style={{ "--d": "300ms" }}>
                            for <em>tonight.</em>
                        </span>
                    </h1>

                    <p className="hero-sub enter" style={{ "--d": "420ms" }}>
                        Drag the poster reel, shortlist two or three contenders, and skip the
                        forty-minute midnight menu scroll.
                    </p>

                    <div className="reel-wrap enter-rise" style={{ "--d": "520ms" }}>
                        <p className="reel-note" aria-hidden="true">
                            drag the reel
                            <svg viewBox="0 0 120 90">
                                <path d="M8 10c40 0 78 14 96 62" />
                                <path d="M92 66l12 8 4-14" />
                            </svg>
                        </p>
                        {reelMovies.length > 0 ? (
                            <CurvedReel movies={reelMovies} onSelect={setSelected} />
                        ) : (
                            <div className="reel reel-empty" aria-hidden="true" />
                        )}
                    </div>

                    <div className="hero-search enter-pop" style={{ "--d": "660ms" }}>
                        <Search
                            ref={searchRef}
                            searchTerm={searchTerm}
                            setSearchTerm={(val) => {
                                setSearchTerm(val);
                                if (view === "shortlist" && val) setView("popular");
                            }}
                            onSubmit={scrollToFilms}
                        />
                    </div>

                    <div className="hero-quick enter" style={{ "--d": "780ms" }}>
                        <button type="button" className="quick-link" onClick={surpriseMe}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                            </svg>
                            Surprise me with one pick
                        </button>
                        <span className="quick-sep" aria-hidden="true">
                            ·
                        </span>
                        <a href="#films" className="quick-muted">
                            {shortlist.length > 0
                                ? `${shortlist.length} saved for tonight`
                                : "Tap any poster for synopsis"}
                        </a>
                    </div>
                </section>

                <Trending
                    items={trendingItems}
                    onPick={pickTrending}
                    onSelectMovie={setSelected}
                />

                <section
                    id="films"
                    ref={filmsRef}
                    className="section films"
                    aria-labelledby="films-title"
                    aria-busy={status === "loading"}
                >
                    <div className="section-head">
                        <p className="eyebrow">
                            [ {filmsStep} ]{" "}
                            {view === "shortlist"
                                ? "Saved in this browser"
                                : query
                                  ? "Search results"
                                  : view === "rating"
                                    ? "Highest rated"
                                    : "Screening room"}
                        </p>
                        <h2 id="films-title">
                            {view === "shortlist" ? (
                                <>
                                    Tonight’s <em>shortlist</em>
                                </>
                            ) : query ? (
                                <>
                                    Matches for <em>“{query}”</em>
                                </>
                            ) : view === "rating" ? (
                                <>
                                    Critics’ &amp; crowd <em>favourites</em>
                                </>
                            ) : (
                                <>
                                    What’s playing <em>tonight</em>
                                </>
                            )}
                        </h2>
                        {status === "ready" && (
                            <p className="section-count" aria-live="polite">
                                {displayedMovies.length}{" "}
                                {displayedMovies.length === 1 ? "film" : "films"}
                            </p>
                        )}
                    </div>

                    <div className="toolbar" role="region" aria-label="Filter and sort films">
                        <div className="pill-row" role="group" aria-label="View">
                            <button
                                type="button"
                                className={`filter-pill ${view === "popular" ? "is-active" : ""}`}
                                onClick={() => setView("popular")}
                            >
                                Popular
                            </button>
                            <button
                                type="button"
                                className={`filter-pill ${view === "rating" ? "is-active" : ""}`}
                                onClick={() => setView("rating")}
                            >
                                Top rated
                            </button>
                            <button
                                type="button"
                                className={`filter-pill ${view === "shortlist" ? "is-active" : ""}`}
                                onClick={() => setView("shortlist")}
                            >
                                Shortlist
                                <span className="pill-count">{shortlist.length}</span>
                            </button>
                        </div>

                        <div className="pill-row" role="group" aria-label="Genre">
                            {GENRES.map((g) => (
                                <button
                                    key={g.id}
                                    type="button"
                                    className={`filter-pill is-subtle ${
                                        genre === g.id ? "is-active" : ""
                                    }`}
                                    onClick={() => setGenre(g.id)}
                                >
                                    {g.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {status === "loading" ? (
                        <ul className="movie-grid">
                            {Array.from({ length: 8 }, (_, i) => (
                                <MovieCardSkeleton key={i} />
                            ))}
                        </ul>
                    ) : status === "error" ? (
                        <div className="notice" role="alert">
                            <p className="notice-title">Couldn’t load films</p>
                            <p>{errorMessage}</p>
                        </div>
                    ) : displayedMovies.length === 0 ? (
                        <div className="notice">
                            <p className="notice-title">
                                {view === "shortlist"
                                    ? "Your shortlist is empty"
                                    : `Nothing matched “${query || genre}”`}
                            </p>
                            <p>
                                {view === "shortlist"
                                    ? "Bookmark two or three posters while you browse, then compare them side by side here."
                                    : "Try clearing the genre filter or searching with fewer words."}
                            </p>
                            {(view === "shortlist" || genre !== "all" || query) && (
                                <button
                                    type="button"
                                    className="btn btn-ghost notice-btn"
                                    onClick={() => {
                                        setView("popular");
                                        setGenre("all");
                                        setSearchTerm("");
                                    }}
                                >
                                    Reset filters
                                </button>
                            )}
                        </div>
                    ) : (
                        <ul className="movie-grid">
                            {displayedMovies.map((movie, index) => (
                                <MovieCard
                                    key={movie.id}
                                    movie={movie}
                                    index={index}
                                    isSaved={savedIds.has(movie.id)}
                                    onToggleSave={toggleSave}
                                    onSelect={setSelected}
                                />
                            ))}
                        </ul>
                    )}
                </section>

                <section id="ritual" className="section ritual" aria-labelledby="ritual-title">
                    <div className="section-head">
                        <p className="eyebrow">[ {ritualStep} ] Built for movie night</p>
                        <h2 id="ritual-title">
                            Decide in <em>under a minute</em>
                        </h2>
                    </div>

                    <dl className="ritual-grid">
                        <div>
                            <dt>
                                <span className="ritual-num">01</span>
                                Spin or search
                            </dt>
                            <dd>
                                Fling the curved poster reel to scan tonight’s lineup at a glance,
                                or press <kbd>/</kbd> from anywhere to jump straight to a title.
                            </dd>
                        </div>
                        <div>
                            <dt>
                                <span className="ritual-num">02</span>
                                Keep a tight shortlist
                            </dt>
                            <dd>
                                Bookmark two or three contenders as you browse. Your shortlist
                                stays in your browser with zero sign-up walls.
                            </dd>
                        </div>
                        <div>
                            <dt>
                                <span className="ritual-num">03</span>
                                Let the reel break ties
                            </dt>
                            <dd>
                                Still split between two moods? Hit{" "}
                                <button type="button" className="inline-trigger" onClick={surpriseMe}>
                                    Surprise me
                                </button>{" "}
                                and open a single pick immediately.
                            </dd>
                        </div>
                    </dl>
                </section>
            </main>

            <footer id="about" className="footer">
                <div className="footer-brand">
                    <img src="/logo.svg" alt="" width={36} height={26} />
                    <span>Movies Hub</span>
                </div>
                <p>
                    {hasLiveTmdb ? (
                        <>
                            Live film metadata and posters come from{" "}
                            <a
                                href="https://www.themoviedb.org/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                The Movie Database (TMDB)
                            </a>
                            . This product uses the TMDB API but is not endorsed or certified by
                            TMDB.
                        </>
                    ) : (
                        <>
                            Currently showing the built-in 12-film illustrated archive. Set{" "}
                            <code>VITE_TMDB_API_KEY</code> in <code>.env</code> to switch the reel,
                            search and genre filters to live{" "}
                            <a
                                href="https://www.themoviedb.org/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                TMDB
                            </a>{" "}
                            data, and <code>VITE_APPWRITE_*</code> for shared trending counts.
                        </>
                    )}
                </p>
            </footer>

            <MovieDialog
                movie={selected}
                isSaved={selected ? savedIds.has(selected.id) : false}
                onToggleSave={toggleSave}
                onClose={() => setSelected(null)}
            />
        </>
    );
};

export default App;
