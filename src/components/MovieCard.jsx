import { memo } from "react";
import { getMovieImageSource, handleImageError } from "../utils/media";

const STAGGER_DELAYS_MS = [0, 45, 82, 112, 136, 155];

const formatMediaLabel = (mediaType) => {
    if (mediaType === "person") return "Person";
    if (mediaType === "tvSeries" || mediaType === "tvMiniSeries" || mediaType === "tv") {
        return "Series";
    }
    if (mediaType === "short") return "Short";
    if (mediaType === "video") return "Video";
    return "Movie";
};

const MovieCard = ({
    movie,
    index = 0,
    animateEntrance = false,
    isSaved = false,
    onSelect,
    onToggleWatchlist
}) => {
    const {
        title,
        vote_average,
        release_date,
        original_language,
        media_type,
        subtitle
    } = movie;

    const isPerson = media_type === "person";
    const staggerDelay =
        STAGGER_DELAYS_MS[Math.min(index, STAGGER_DELAYS_MS.length - 1)];

    const rawCandidate =
        movie.poster_url || movie.poster_path || movie.full_poster_url || "";
    const posterSrc = getMovieImageSource(movie, "card");
    const year = release_date ? String(release_date).split("-")[0] : "";
    const hasRating = Number(vote_average) > 0;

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
                        onError={(event) =>
                            handleImageError(event, rawCandidate, "card")
                        }
                    />
                    {isPerson && (
                        <span className="media-badge">Actor / Person</span>
                    )}
                </div>

                <div className="mt-4">
                    <h3>{title}</h3>

                    {isPerson ? (
                        <div className="content">
                            <p className="text-sm text-light-200 line-clamp-1">
                                {subtitle || "Person"}
                            </p>
                        </div>
                    ) : hasRating ? (
                        <div className="content">
                            <div className="rating">
                                <img
                                    src="/star.svg"
                                    width={16}
                                    height={16}
                                    alt=""
                                />
                                <p>{Number(vote_average).toFixed(1)}</p>
                            </div>
                            <span aria-hidden="true">•</span>
                            <p className="lang">{original_language || "en"}</p>
                            <span aria-hidden="true">•</span>
                            <p className="year">{year || "N/A"}</p>
                        </div>
                    ) : (
                        <div className="content">
                            <p className="lang">
                                {formatMediaLabel(media_type)}
                            </p>
                            {year && (
                                <>
                                    <span aria-hidden="true">•</span>
                                    <p className="year">{year}</p>
                                </>
                            )}
                            {subtitle && (
                                <p className="w-full text-xs text-light-200/80 line-clamp-1">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </button>
        </li>
    );
};

export default memo(MovieCard);
