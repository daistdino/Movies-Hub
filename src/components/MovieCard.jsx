import Poster from "./Poster";
import { ratingOf, yearOf } from "../tmdb";

const MovieCard = ({ movie, index = 0, isSaved = false, onToggleSave, onSelect }) => {
    const { title, vote_average, release_date, original_language, genre } = movie;

    return (
        <li className="movie-card" style={{ "--i": Math.min(index, 11) }}>
            <div className="movie-card-shell">
                <button
                    type="button"
                    className="movie-card-open"
                    onClick={() => onSelect(movie)}
                >
                    <figure>
                        <Poster movie={movie} />
                        <span className="rating-chip">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.5 2.9 1.1-6.1-4.4-4.3 6.1-.9z" />
                            </svg>
                            {ratingOf(vote_average)}
                        </span>
                    </figure>
                    <h3>{title}</h3>
                    <p className="meta">
                        <span>{yearOf(release_date)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="lang">{original_language}</span>
                        {genre && (
                            <>
                                <span aria-hidden="true">·</span>
                                <span>{genre}</span>
                            </>
                        )}
                    </p>
                </button>

                {onToggleSave && (
                    <button
                        type="button"
                        className={`save-chip ${isSaved ? "is-saved" : ""}`}
                        aria-pressed={isSaved}
                        aria-label={
                            isSaved
                                ? `Remove ${title} from tonight's shortlist`
                                : `Save ${title} to tonight's shortlist`
                        }
                        onClick={() => onToggleSave(movie)}
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z" />
                        </svg>
                    </button>
                )}
            </div>
        </li>
    );
};

export const MovieCardSkeleton = () => (
    <li className="movie-card is-skeleton" aria-hidden="true">
        <div className="skeleton-poster" />
        <div className="skeleton-line" />
        <div className="skeleton-line short" />
    </li>
);

export default MovieCard;
