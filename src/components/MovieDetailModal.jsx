import { useEffect, useRef } from "react";

const MovieDetailModal = ({
    movie,
    isOpen,
    isSaved,
    onClose,
    onToggleWatchlist
}) => {
    const closeButtonRef = useRef(null);
    const lastActiveElementRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            lastActiveElementRef.current = document.activeElement;
            closeButtonRef.current?.focus({ preventScroll: true });
        } else if (lastActiveElementRef.current instanceof HTMLElement) {
            lastActiveElementRef.current.focus({ preventScroll: true });
            lastActiveElementRef.current = null;
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    const posterSrc = movie?.poster_path
        ? movie.poster_path.startsWith("http")
            ? movie.poster_path
            : `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : movie?.poster_url || "/no-movie.png";

    const year = movie?.release_date
        ? movie.release_date.split("-")[0]
        : "N/A";
    const rating = movie?.vote_average
        ? Number(movie.vote_average).toFixed(1)
        : "N/A";

    return (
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
                        <div className="sm:w-[240px] shrink-0 bg-white/[0.04] aspect-[16/9] sm:aspect-[2/3] overflow-hidden">
                            <img
                                src={posterSrc}
                                width={500}
                                height={750}
                                alt={movie.title}
                                className="w-full h-full object-cover"
                                onError={(event) => {
                                    if (
                                        event.currentTarget.dataset
                                            .fallbackApplied === "true"
                                    ) {
                                        return;
                                    }
                                    event.currentTarget.dataset.fallbackApplied =
                                        "true";
                                    event.currentTarget.src = "/no-movie.png";
                                }}
                            />
                        </div>

                        <div className="modal-scroll">
                            <div className="pr-10">
                                <h2
                                    id="movie-modal-title"
                                    className="text-2xl font-bold text-white leading-tight"
                                >
                                    {movie.title}
                                </h2>
                                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-light-200">
                                    <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums">
                                        <img
                                            src="/star.svg"
                                            width={16}
                                            height={16}
                                            alt=""
                                            className="size-4"
                                        />
                                        {rating}
                                    </span>
                                    <span aria-hidden="true">•</span>
                                    <span className="tabular-nums">{year}</span>
                                    <span aria-hidden="true">•</span>
                                    <span className="uppercase tracking-wide text-xs font-medium">
                                        {movie.original_language || "en"}
                                    </span>
                                </div>
                            </div>

                            <p className="text-sm sm:text-base leading-relaxed text-light-200/90">
                                {movie.overview ||
                                    "No overview is available for this movie."}
                            </p>

                            <div className="mt-auto pt-2 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    className={`modal-action ${
                                        isSaved
                                            ? "bg-[#AB8BFF] border-[#D6C7FF] text-primary"
                                            : "bg-light-100/10 border-white/15 text-white"
                                    }`}
                                    aria-pressed={isSaved}
                                    onClick={() => onToggleWatchlist?.(movie)}
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill={isSaved ? "currentColor" : "none"}
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                                    </svg>
                                    {isSaved
                                        ? "Saved in Watchlist"
                                        : "Save to Watchlist"}
                                </button>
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
    );
};

export default MovieDetailModal;
