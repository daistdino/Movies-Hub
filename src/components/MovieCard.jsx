const STAGGER_DELAYS_MS = [0, 45, 82, 112, 136, 155];

const MovieCard = ({
    movie,
    index = 0,
    animateEntrance = false,
    isSaved = false,
    onSelect,
    onToggleWatchlist
}) => {
    const { title, vote_average, poster_path, release_date, original_language } =
        movie;

    const staggerDelay =
        STAGGER_DELAYS_MS[Math.min(index, STAGGER_DELAYS_MS.length - 1)];

    const posterSrc = poster_path
        ? poster_path.startsWith("http")
            ? poster_path
            : `https://image.tmdb.org/t/p/w500${poster_path}`
        : "/no-movie.png";

    return (
        <li
            className={`movie-card${animateEntrance ? " movie-card-enter" : ""}`}
            style={
                animateEntrance
                    ? { "--stagger-delay": `${staggerDelay}ms` }
                    : undefined
            }
        >
            <button
                type="button"
                className="watchlist-btn"
                data-saved={isSaved ? "true" : "false"}
                aria-pressed={isSaved}
                aria-label={
                    isSaved
                        ? `Remove ${title} from watchlist`
                        : `Save ${title} to watchlist`
                }
                onClick={(event) => {
                    event.stopPropagation();
                    onToggleWatchlist?.(movie);
                }}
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
            </button>

            <button
                type="button"
                className="movie-card-trigger"
                onClick={() => onSelect?.(movie)}
                aria-label={`View details for ${title}`}
            >
                <div className="poster-frame">
                    <img
                        src={posterSrc}
                        width={500}
                        height={750}
                        loading={index < 4 ? "eager" : "lazy"}
                        decoding="async"
                        alt={title}
                        onError={(event) => {
                            if (
                                event.currentTarget.dataset.fallbackApplied ===
                                "true"
                            ) {
                                return;
                            }
                            event.currentTarget.dataset.fallbackApplied =
                                "true";
                            event.currentTarget.src = "/no-movie.png";
                        }}
                    />
                </div>

                <div className="mt-4">
                    <h3>{title}</h3>

                    <div className="content">
                        <div className="rating">
                            <img
                                src="/star.svg"
                                width={16}
                                height={16}
                                alt=""
                            />
                            <p>
                                {vote_average
                                    ? Number(vote_average).toFixed(1)
                                    : "N/A"}
                            </p>
                        </div>
                        <span aria-hidden="true">•</span>
                        <p className="lang">{original_language || "en"}</p>
                        <span aria-hidden="true">•</span>
                        <p className="year">
                            {release_date ? release_date.split("-")[0] : "N/A"}
                        </p>
                    </div>
                </div>
            </button>
        </li>
    );
};

export default MovieCard;
