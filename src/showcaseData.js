// Illustrated arthouse poster sprite sheet (1744 × 2336, 4 × 3 grid).
// Used as an out-of-the-box showcase catalogue whenever VITE_TMDB_API_KEY is not configured.
export const SHOWCASE_SHEET_URL =
    "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261029_010644_837e04ca-2418-45c1-b8e0-0233265c4cd5.png";

const SHEET_W = 1744;
const SHEET_H = 2336;

// Crop top margin by 44px so only the film title and screen-print artwork appear.
const crop = (x, y, w, h) => ({
    sheet: SHOWCASE_SHEET_URL,
    sheetW: SHEET_W,
    sheetH: SHEET_H,
    x,
    y: y + 41,
    w,
    h: h - 41
});

export const GENRES = [
    { id: "all", label: "All films", tmdbId: null },
    { id: "Drama", label: "Drama", tmdbId: 18 },
    { id: "Thriller", label: "Thriller", tmdbId: 53 },
    { id: "Mystery", label: "Mystery", tmdbId: 9648 },
    { id: "Romance", label: "Romance", tmdbId: 10749 },
    { id: "Western", label: "Western", tmdbId: 37 },
    { id: "Comedy", label: "Comedy", tmdbId: 35 }
];

export const SHOWCASE_MOVIES = [
    {
        id: "showcase-noon",
        isShowcase: true,
        title: "Noon in Ashes",
        original_title: "Hai no Shogo",
        release_date: "1971-09-18",
        original_language: "ja",
        vote_average: 8.6,
        vote_count: 1840,
        popularity: 98,
        runtime: 112,
        genre: "Western",
        genre_ids: [37],
        overview:
            "A lone rider crosses an alkali desert at high noon to settle a thirty-year debt, learning too late who hired him to make the journey.",
        crop: crop(74, 72, 347, 659)
    },
    {
        id: "showcase-door",
        isShowcase: true,
        title: "Red Door",
        original_title: "Akai Tobira",
        release_date: "1989-11-03",
        original_language: "ja",
        vote_average: 8.4,
        vote_count: 2310,
        popularity: 95,
        runtime: 114,
        genre: "Thriller",
        genre_ids: [53],
        overview:
            "On a grand picture palace's closing night, a projectionist threads an unmarked reel and follows its clues down corridors that were bricked up decades earlier.",
        crop: crop(1331, 1579, 344, 677)
    },
    {
        id: "showcase-bluehour",
        isShowcase: true,
        title: "The Blue Hour",
        original_title: "Ao no Toki",
        release_date: "1962-05-24",
        original_language: "ja",
        vote_average: 8.3,
        vote_count: 1490,
        popularity: 91,
        runtime: 97,
        genre: "Romance",
        genre_ids: [10749],
        overview:
            "Across one long dusk in a northern harbour town, a ferry clerk and a passenger waiting on the last boat trade small inventions until the harbour lights come on.",
        crop: crop(914, 72, 342, 659)
    },
    {
        id: "showcase-storm",
        isShowcase: true,
        title: "Light in the Storm",
        original_title: "Arashi no Hi",
        release_date: "1978-02-11",
        original_language: "ja",
        vote_average: 8.5,
        vote_count: 1765,
        popularity: 89,
        runtime: 127,
        genre: "Drama",
        genre_ids: [18],
        overview:
            "A lighthouse keeper and his teenage son wait out a three-day gale alongside a survivor washed onto the rocks who refuses to give his name.",
        crop: crop(74, 1571, 345, 681)
    },
    {
        id: "showcase-green",
        isShowcase: true,
        title: "The Green Road",
        original_title: "Midori no Michi",
        release_date: "1969-10-09",
        original_language: "ja",
        vote_average: 8.1,
        vote_count: 1280,
        popularity: 86,
        runtime: 101,
        genre: "Mystery",
        genre_ids: [9648],
        overview:
            "Sent to chart a logging road through old-growth cedar, a young surveyor keeps finding fresh survey stakes driven into the moss one day ahead of him.",
        crop: crop(497, 815, 344, 674)
    },
    {
        id: "showcase-observer",
        isShowcase: true,
        title: "The Observer",
        original_title: "Kansatsusha",
        release_date: "1973-04-14",
        original_language: "ja",
        vote_average: 8.2,
        vote_count: 1620,
        popularity: 84,
        runtime: 96,
        genre: "Thriller",
        genre_ids: [53],
        overview:
            "Working the graveyard shift in an empty ministry tower, a night watchman notices the security logs recording footsteps on floors with no cameras.",
        crop: crop(915, 815, 342, 675)
    },
    {
        id: "showcase-river",
        isShowcase: true,
        title: "River of Salt",
        original_title: "Shio no Kawa",
        release_date: "1964-08-29",
        original_language: "ja",
        vote_average: 8.0,
        vote_count: 980,
        popularity: 80,
        runtime: 121,
        genre: "Drama",
        genre_ids: [18],
        overview:
            "Two estranged brothers pole a timber salt barge forty miles downriver toward an industrial port that has already forgotten their trade.",
        crop: crop(1332, 72, 344, 659)
    },
    {
        id: "showcase-summer",
        isShowcase: true,
        title: "The Last Summer",
        original_title: "Saigo no Natsu",
        release_date: "1966-07-16",
        original_language: "ja",
        vote_average: 7.9,
        vote_count: 1120,
        popularity: 78,
        runtime: 109,
        genre: "Drama",
        genre_ids: [18],
        overview:
            "During the final August before a hydroelectric dam floods their valley, three childhood friends catalogue every house that is about to vanish underwater.",
        crop: crop(74, 813, 344, 676)
    },
    {
        id: "showcase-valley",
        isShowcase: true,
        title: "The Silent Valley",
        original_title: "Shizukana Tani",
        release_date: "1958-11-22",
        original_language: "ja",
        vote_average: 8.1,
        vote_count: 940,
        popularity: 75,
        runtime: 104,
        genre: "Drama",
        genre_ids: [18],
        overview:
            "A botanist returns to the high mountain parish her family left thirty years earlier and discovers the winter ledger in the schoolhouse is still being updated.",
        crop: crop(497, 72, 344, 659)
    },
    {
        id: "showcase-tide",
        isShowcase: true,
        title: "The Long Tide",
        original_title: "Nagai Shio",
        release_date: "1981-03-07",
        original_language: "ja",
        vote_average: 7.8,
        vote_count: 870,
        popularity: 73,
        runtime: 99,
        genre: "Drama",
        genre_ids: [18],
        overview:
            "Chalking high-water marks along a stone breakwater, a radio operator pieces together transmissions from trawlers beyond the winter fog bank.",
        crop: crop(496, 1577, 343, 678)
    },
    {
        id: "showcase-birds",
        isShowcase: true,
        title: "The Fallen Birds",
        original_title: "Ochita Tori",
        release_date: "1975-10-31",
        original_language: "ja",
        vote_average: 7.9,
        vote_count: 1035,
        popularity: 71,
        runtime: 118,
        genre: "Mystery",
        genre_ids: [9648, 18],
        overview:
            "When migrating flocks abruptly detour around a quiet ridge town, the stationmaster's daughter sets out into the birch hills to hear what drove them off.",
        crop: crop(1331, 815, 345, 675)
    },
    {
        id: "showcase-war",
        isShowcase: true,
        title: "A Quiet War",
        original_title: "Shizukana Senso",
        release_date: "1985-06-01",
        original_language: "ja",
        vote_average: 8.0,
        vote_count: 1340,
        popularity: 76,
        runtime: 103,
        genre: "Comedy",
        genre_ids: [35],
        overview:
            "Two retired neighbours wage an exquisitely polite thirty-year dispute over a plum tree leaning three inches across a shared stone wall.",
        crop: crop(913, 1579, 343, 676)
    }
];

export const SHOWCASE_TRENDING = SHOWCASE_MOVIES.slice(0, 5).map((movie) => ({
    $id: `trend-${movie.id}`,
    searchTerm: movie.title,
    movie
}));
