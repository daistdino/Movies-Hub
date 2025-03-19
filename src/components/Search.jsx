const Search = ({ searchTerm, setSearchTerm }) => {
    return (
        <div className="search ">
            <div>
                <img width={20} height={20} src="search.svg" alt="search" />
                <input
                    type="text"
                    placeholder="search through thousands fo movies"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
    );
};

export default Search;
