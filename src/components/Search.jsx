import { forwardRef } from "react";

const Search = forwardRef(({ searchTerm, setSearchTerm, onSubmit }, ref) => {
    return (
        <form
            className="search"
            role="search"
            onSubmit={(e) => {
                e.preventDefault();
                onSubmit?.();
            }}
        >
            <label htmlFor="movie-search" className="sr-only">
                Search for a film
            </label>
            <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
            </svg>
            <input
                ref={ref}
                id="movie-search"
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search any film…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            {!searchTerm && (
                <kbd className="search-kbd" aria-hidden="true">
                    /
                </kbd>
            )}
            <button type="submit" className="search-submit">
                Find it
            </button>
        </form>
    );
});

Search.displayName = "Search";

export default Search;
