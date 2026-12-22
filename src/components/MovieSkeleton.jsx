const SKELETON_CARDS = Array.from({ length: 8 }, (_, i) => i);
const TRENDING_SLOTS = Array.from({ length: 5 }, (_, i) => i);

export const TrendingSkeleton = () => (
    <section className="trending" aria-label="Loading trending movies">
        <h2>Trending</h2>
        <ul>
            {TRENDING_SLOTS.map((slot) => (
                <li key={slot}>
                    <p aria-hidden="true">{slot + 1}</p>
                    <div className="skeleton-pulse -ml-3.5 w-[127px] h-[163px] rounded-lg shrink-0" />
                </li>
            ))}
        </ul>
    </section>
);

const MovieSkeleton = () => (
    <ul aria-label="Loading movies" aria-busy="true">
        {SKELETON_CARDS.map((card) => (
            <li key={card} className="movie-card">
                <div className="skeleton-pulse w-full aspect-[2/3] rounded-xl" />
                <div className="mt-4 space-y-2.5">
                    <div className="skeleton-pulse h-5 w-3/4" />
                    <div className="skeleton-pulse h-4 w-1/2" />
                </div>
            </li>
        ))}
    </ul>
);

export default MovieSkeleton;
