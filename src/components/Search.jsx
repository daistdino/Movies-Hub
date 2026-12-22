import { useEffect, useRef } from "react";

const Search = ({ searchTerm, setSearchTerm, isModalOpen }) => {
    const inputRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (isModalOpen) return;

            const target = event.target;
            const isEditable =
                target instanceof HTMLElement &&
                (target.tagName === "INPUT" ||
                    target.tagName === "TEXTAREA" ||
                    target.tagName === "SELECT" ||
                    target.isContentEditable);

            if (
                event.key === "/" &&
                !isEditable &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.altKey
            ) {
                event.preventDefault();
                inputRef.current?.focus();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isModalOpen]);

    const handleInputKeyDown = (event) => {
        if (event.key === "Escape") {
            if (searchTerm) {
                setSearchTerm("");
            } else {
                inputRef.current?.blur();
            }
        }
    };

    return (
        <div className="search">
            <div className="search-inner">
                <img width={20} height={20} src="/search.svg" alt="" />
                <input
                    ref={inputRef}
                    type="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    spellCheck={false}
                    aria-label="Search movies, series, or actors"
                    placeholder="Search any movie, series, or actor (e.g. Home Alone, Macaulay Culkin)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                />
                {searchTerm ? (
                    <button
                        type="button"
                        className="search-clear"
                        aria-label="Clear search"
                        onClick={() => {
                            setSearchTerm("");
                            inputRef.current?.focus();
                        }}
                    >
                        <svg
                            width="16"
                            height="16"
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
                ) : (
                    <kbd className="search-kbd" aria-hidden="true">
                        /
                    </kbd>
                )}
            </div>
        </div>
    );
};

export default Search;
