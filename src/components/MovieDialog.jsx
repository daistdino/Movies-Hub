import { useEffect, useRef } from "react";
import Poster from "./Poster";
import { backdropUrl, ratingOf, yearOf } from "../tmdb";

const MovieDialog = ({ movie, isSaved = false, onToggleSave, onClose }) => {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (movie && !dialog.open) dialog.showModal();
        if (!movie && dialog.open) dialog.close();
    }, [movie]);

    const backdrop = movie ? backdropUrl(movie.backdrop_path) : null;

    return (
        <dialog
            ref={ref}
            className="movie-dialog"
            aria-labelledby="movie-dialog-title"
            onClose={onClose}
            onClick={(e) => {
                if (e.target === ref.current) ref.current.close();
            }}
        >
            {movie && (
                <div className="dialog-inner">
                    <div className="dialog-media">
                        {backdrop ? (
                            <img src={backdrop} alt="" decoding="async" />
                        ) : (
                            <Poster movie={movie} className="is-poster-fill" />
                        )}
                    </div>

                    <form method="dialog">
                        <button className="dialog-close" aria-label="Close">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M6 6l12 12M18 6 6 18" />
                            </svg>
                        </button>
                    </form>

                    <div className="dialog-body">
                        <div className="dialog-poster">
                            <Poster
                                movie={movie}
                                size="w342"
                                alt={`Poster of ${movie.title}`}
                                loading="eager"
                            />
                        </div>
                        <div className="dialog-text">
                            <p className="eyebrow">
                                {yearOf(movie.release_date)} ·{" "}
                                {movie.original_language?.toUpperCase()}
                                {movie.genre ? ` · ${movie.genre}` : ""}
                                {movie.runtime ? ` · ${movie.runtime} min` : ""}
                            </p>
                            <h2 id="movie-dialog-title">{movie.title}</h2>
                            {movie.original_title && movie.original_title !== movie.title && (
                                <p className="dialog-original">{movie.original_title}</p>
                            )}
                            <dl className="dialog-stats">
                                <div>
                                    <dt>Rating</dt>
                                    <dd>{ratingOf(movie.vote_average)}</dd>
                                </div>
                                <div>
                                    <dt>Votes</dt>
                                    <dd>{(movie.vote_count ?? 0).toLocaleString("en-US")}</dd>
                                </div>
                                <div>
                                    <dt>Released</dt>
                                    <dd>{movie.release_date || "N/A"}</dd>
                                </div>
                            </dl>
                            <p className="dialog-overview">
                                {movie.overview || "No synopsis available for this film yet."}
                            </p>
                            <div className="dialog-actions">
                                {onToggleSave && (
                                    <button
                                        type="button"
                                        className={`btn ${isSaved ? "btn-solid" : "btn-ghost"}`}
                                        onClick={() => onToggleSave(movie)}
                                    >
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z" />
                                        </svg>
                                        {isSaved ? "Saved for tonight" : "Save for tonight"}
                                    </button>
                                )}
                                {!movie.isShowcase && (
                                    <a
                                        className="btn btn-ghost"
                                        href={`https://www.themoviedb.org/movie/${movie.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Open on TMDB
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M7 17 17 7M9 7h8v8" />
                                        </svg>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </dialog>
    );
};

export default MovieDialog;
