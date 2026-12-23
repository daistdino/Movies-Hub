import { memo, startTransition, useEffect, useRef, useState } from "react";
import { getMovieImageSource, handleImageError } from "../utils/media";

const extractKnownTitle = (subtitle = "") => {
    const parts = subtitle.split(",");
    if (parts.length < 2) return "";
    return parts
        .slice(1)
        .join(",")
        .replace(/\(\d{4}\)/g, "")
        .trim();
};

const MovieDetailModal = ({
    movie,
    isOpen,
    isSaved,
    onClose,
    onToggleWatchlist,
    onSearchQuery
}) => {
    const closeButtonRef = useRef(null);
    const lightboxCloseRef = useRef(null);
    const lastActiveElementRef = useRef(null);
    const [details, setDetails] = useState({ overview: "", thumbnail: "" });
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setIsLightboxOpen(false);
            if (lastActiveElementRef.current instanceof HTMLElement) {
                lastActiveElementRef.current.focus({ preventScroll: true });
                lastActiveElementRef.current = null;
            }
            return;
        }

        lastActiveElementRef.current = document.activeElement;
        closeButtonRef.current?.focus({ preventScroll: true });
    }, [isOpen]);

    useEffect(() => {
        if (isLightboxOpen) {
            lightboxCloseRef.current?.focus({ preventScroll: true });
        }
    }, [isLightboxOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                if (isLightboxOpen) {
                    setIsLightboxOpen(false);
                } else {
                    onClose();
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, isLightboxOpen, onClose]);

    useEffect(() => {
        setIsLightboxOpen(false);
        if (!isOpen || !movie) return;

        if (movie.overview) {
            setDetails({ overview: movie.overview, thumbnail: "" });
            setIsDetailsLoading(false);
            return;
        }

        const controller = new AbortController();
        setDetails({ overview: "", thumbnail: "" });
        setIsDetailsLoading(true);

        const params = new URLSearchParams({
            title: movie.title || "",
            year: movie.release_date ? String(movie.release_date).split("-")[0] : "",
            type: movie.media_type || "movie"
        });

        fetch(`/api/details?${params.toString()}`, { signal: controller.signal })
            .then((res) => (res.ok ? res.json() : { overview: "", thumbnail: "" }))
            .then((data) => {
                startTransition(() => {
                    setDetails({
                        overview: data?.overview || "",
                        thumbnail: data?.thumbnail || ""
                    });
                });
            })
            .catch((error) => {
                if (error.name === "AbortError") return;
                startTransition(() => {
                    setDetails({ overview: "", thumbnail: "" });
                });
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    startTransition(() => {
                        setIsDetailsLoading(false);
                    });
                }
            });

        return () => controller.abort();
    }, [isOpen, movie]);

    const isPerson = movie?.media_type === "person";
    const rawCardCandidate =
        movie?.poster_url || movie?.poster_path || movie?.full_poster_url || "";
    const rawFullCandidate =
        movie?.full_poster_url ||
        details.thumbnail ||
        movie?.poster_url ||
        movie?.poster_path ||
        "";

    const posterSrc = movie ? getMovieImageSource(movie, "card") : "/no-movie.png";
    const fullPosterSrc = movie
        ? getMovieImageSource(
              {
                  ...movie,
                  full_poster_url:
                      movie.full_poster_url || details.thumbnail || ""
              },
              "full"
          )
        : "/no-movie.png";

    const year = movie?.release_date
        ? String(movie.release_date).split("-")[0]
        : "";
    const hasRating = Number(movie?.vote_average) > 0;
    const overviewText = movie?.overview || details.overview;
    const knownForTitle = isPerson ? extractKnownTitle(movie?.subtitle) : "";

    return (
        <>
            <div
                className="modal-backdrop"
                data-open={isOpen ? "true" : "false"}
                aria-hidden={!isOpen}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        onClose();
                    }
                }}
            >
                <div
                    className="modal-panel"
                    data-open={isOpen ? "true" : "false"}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="movie-modal-title"
                    tabIndex={-1}
                >
                    <button
                        ref={closeButtonRef}
                        type="button"
                        className="modal-close"
                        aria-label="Close movie details"
                        onClick={onClose}
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                        </svg>
                    </button>

                    {movie && (
                        <>
                            <button
                                type="button"
                                className="modal-poster-btn"
                                onClick={() => setIsLightboxOpen(true)}
                                aria-label={`View full photo of ${movie.title}`}
                            >
                                <img
                                    key={posterSrc}
                                    src={posterSrc}
                                    width={500}
                                    height={750}
                                    decoding="async"
                                    alt={movie.title}
                                    className="w-full h-full object-contain sm:object-cover"
                                    onError={(event) =>
                                        handleImageError(
                                            event,
                                            rawCardCandidate,
                                            "card"
                                        )
                                    }
                                />
                                <span className="modal-poster-hint">
                                    View full photo
                                </span>
                            </button>

                            <div className="modal-scroll">
                                <div className="pr-10">
                                    <h2
                                        id="movie-modal-title"
                                        className="text-2xl font-bold text-white leading-tight"
                                    >
                                        {movie.title}
                                    </h2>
                                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-light-200">
                                        {isPerson ? (
                                            <span className="inline-flex items-center rounded-full border border-light-100/25 bg-light-100/10 px-2.5 py-0.5 text-xs font-medium text-light-100">
                                                Actor / Person
                                            </span>
                                        ) : hasRating ? (
                                            <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums">
                                                <img
                                                    src="/star.svg"
                                                    width={16}
                                                    height={16}
                                                    alt=""
                                                    className="size-4"
                                                />
                                                {Number(
                                                    movie.vote_average
                                                ).toFixed(1)}
                                            </span>
                                        ) : null}

                                        {year && (
                                            <>
                                                {(hasRating || isPerson) && (
                                                    <span aria-hidden="true">
                                                        •
                                                    </span>
                                                )}
                                                <span className="tabular-nums">
                                                    {year}
                                                </span>
                                            </>
                                        )}

                                        {movie.original_language && (
                                            <>
                                                <span aria-hidden="true">
                                                    •
                                                </span>
                                                <span className="uppercase tracking-wide text-xs font-medium">
                                                    {movie.original_language}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                    {movie.subtitle && (
                                        <p className="mt-2 text-sm text-light-200/80">
                                            {movie.subtitle}
                                        </p>
                                    )}
                                </div>

                                {isDetailsLoading ? (
                                    <div
                                        className="space-y-2 py-1"
                                        aria-label="Loading overview"
                                    >
                                        <div className="skeleton-pulse h-4 w-full" />
                                        <div className="skeleton-pulse h-4 w-5/6" />
                                        <div className="skeleton-pulse h-4 w-2/3" />
                                    </div>
                                ) : (
                                    <p className="text-sm sm:text-base leading-relaxed text-light-200/90">
                                        {overviewText ||
                                            "No additional summary is available for this title yet."}
                                    </p>
                                )}

                                <div className="mt-auto pt-2 flex flex-wrap items-center gap-2.5">
                                    <button
                                        type="button"
                                        className={`modal-action ${
                                            isSaved
                                                ? "bg-[#AB8BFF] border-[#D6C7FF] text-primary"
                                                : "bg-light-100/10 border-white/15 text-white"
                                        }`}
                                        aria-pressed={isSaved}
                                        onClick={() =>
                                            onToggleWatchlist?.(movie)
                                        }
                                    >
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill={
                                                isSaved
                                                    ? "currentColor"
                                                    : "none"
                                            }
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                                        </svg>
                                        {isSaved
                                            ? "Saved"
                                            : "Save to Watchlist"}
                                    </button>

                                    {knownForTitle && (
                                        <button
                                            type="button"
                                            className="modal-action bg-transparent border-light-100/25 text-light-100"
                                            onClick={() => {
                                                onSearchQuery?.(knownForTitle);
                                                onClose();
                                            }}
                                        >
                                            Find {knownForTitle}
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        className="modal-action bg-transparent border-white/15 text-light-200"
                                        onClick={onClose}
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <div
                className="lightbox-backdrop"
                data-open={isLightboxOpen ? "true" : "false"}
                aria-hidden={!isLightboxOpen}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        setIsLightboxOpen(false);
                    }
                }}
            >
                <div
                    className="lightbox-panel"
                    data-open={isLightboxOpen ? "true" : "false"}
                    role="dialog"
                    aria-modal="true"
                    aria-label={
                        movie ? `Full photo of ${movie.title}` : "Full photo"
                    }
                >
                    <button
                        ref={lightboxCloseRef}
                        type="button"
                        className="modal-close"
                        aria-label="Close full photo"
                        onClick={() => setIsLightboxOpen(false)}
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                        </svg>
                    </button>

                    {movie && (
                        <img
                            key={fullPosterSrc}
                            src={fullPosterSrc}
                            decoding="async"
                            alt={movie.title}
                            className="lightbox-image"
                            onError={(event) =>
                                handleImageError(
                                    event,
                                    rawFullCandidate,
                                    "full"
                                )
                            }
                        />
                    )}
                </div>
            </div>
        </>
    );
};

export default memo(MovieDetailModal);
