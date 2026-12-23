import { memo } from "react";
import { handleImageError, toProxiedImageUrl } from "../utils/media";

const TrendingList = ({ movies, onSelect }) => {
    if (!movies?.length) return null;

    return (
        <section className="trending">
            <h2>Trending</h2>
            <ul>
                {movies.map((movie, index) => {
                    const rawTrendingPoster = movie.poster_url || "";
                    return (
                        <li key={movie.$id}>
                            <p aria-hidden="true">{index + 1}</p>
                            <button
                                type="button"
                                className="trending-trigger"
                                aria-label={`View details for ${movie.title || movie.searchTerm || "trending movie"}`}
                                onClick={() => onSelect?.(movie)}
                            >
                                <img
                                    src={toProxiedImageUrl(
                                        rawTrendingPoster,
                                        "card"
                                    )}
                                    width={127}
                                    height={163}
                                    loading="lazy"
                                    decoding="async"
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
    );
};

export default memo(TrendingList);
