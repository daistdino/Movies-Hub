import Poster from "./Poster";

const Trending = ({ items, onPick, onSelectMovie }) => {
    if (!items.length) return null;

    return (
        <section id="trending" className="section trending" aria-labelledby="trending-title">
            <div className="section-head">
                <p className="eyebrow">[ 01 ] Most looked up</p>
                <h2 id="trending-title">
                    Five films <em>making the rounds</em>
                </h2>
                <p className="section-count">Top 5</p>
            </div>
            <ol className="trending-row">
                {items.map((item, index) => {
                    const label = item.movie?.title || item.searchTerm;
                    return (
                        <li key={item.$id}>
                            <button
                                type="button"
                                aria-label={label}
                                onClick={() =>
                                    item.movie ? onSelectMovie(item.movie) : onPick(item.searchTerm)
                                }
                            >
                                <span className="trending-num" aria-hidden="true">
                                    {index + 1}
                                </span>
                                <span className="trending-poster">
                                    <Poster movie={item.movie || item} size="w342" />
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
};

export default Trending;
