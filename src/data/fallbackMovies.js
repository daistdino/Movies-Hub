export const FALLBACK_MOVIES = [
    {
        id: 693134,
        title: "Dune: Part Two",
        vote_average: 8.2,
        release_date: "2024-02-27",
        original_language: "en",
        poster_path: "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
        overview:
            "Paul Atreides unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family."
    },
    {
        id: 872585,
        title: "Oppenheimer",
        vote_average: 8.1,
        release_date: "2023-07-19",
        original_language: "en",
        poster_path: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
        overview:
            "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb."
    },
    {
        id: 569094,
        title: "Spider-Man: Across the Spider-Verse",
        vote_average: 8.4,
        release_date: "2023-05-31",
        original_language: "en",
        poster_path: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
        overview:
            "After reuniting with Gwen Stacy, Brooklyn's full-time, friendly neighborhood Spider-Man is catapulted across the Multiverse."
    },
    {
        id: 157336,
        title: "Interstellar",
        vote_average: 8.4,
        release_date: "2014-11-05",
        original_language: "en",
        poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        overview:
            "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel."
    },
    {
        id: 496243,
        title: "Parasite",
        vote_average: 8.5,
        release_date: "2019-05-30",
        original_language: "ko",
        poster_path: "/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
        overview:
            "All unemployed, Ki-taek's family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected incident."
    },
    {
        id: 414906,
        title: "The Batman",
        vote_average: 7.7,
        release_date: "2022-03-01",
        original_language: "en",
        poster_path: "/74xTEgt7R36Fpooo50r9T25onhq.jpg",
        overview:
            "In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler."
    },
    {
        id: 335984,
        title: "Blade Runner 2049",
        vote_average: 7.6,
        release_date: "2017-10-04",
        original_language: "en",
        poster_path: "/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg",
        overview:
            "Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what's left of society into chaos."
    },
    {
        id: 329865,
        title: "Arrival",
        vote_average: 7.6,
        release_date: "2016-11-10",
        original_language: "en",
        poster_path: "/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
        overview:
            "Taking place after alien crafts land around the world, an expert linguist is recruited by the military to determine whether they come in peace or are a threat."
    },
    {
        id: 545611,
        title: "Everything Everywhere All at Once",
        vote_average: 7.8,
        release_date: "2022-03-24",
        original_language: "en",
        poster_path: "/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
        overview:
            "An aging Chinese immigrant is swept up in an insane adventure, where she alone can save what's important to her by connecting with the lives she could have led."
    },
    {
        id: 244786,
        title: "Whiplash",
        vote_average: 8.4,
        release_date: "2014-10-10",
        original_language: "en",
        poster_path: "/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
        overview:
            "Under the direction of a ruthless instructor, a talented young drummer begins to pursue perfection at any cost, even his humanity."
    },
    {
        id: 27205,
        title: "Inception",
        vote_average: 8.4,
        release_date: "2010-07-15",
        original_language: "en",
        poster_path: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
        overview:
            "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life."
    },
    {
        id: 76341,
        title: "Mad Max: Fury Road",
        vote_average: 7.6,
        release_date: "2015-05-13",
        original_language: "en",
        poster_path: "/hA2ple9q4qnwxp3hKVNhroipsir.jpg",
        overview:
            "An apocalyptic story set in the furthest reaches of our planet, in a stark desert landscape where humanity is broken, and almost everyone is crazed fighting for the necessities of life."
    }
];

export const FALLBACK_TRENDING = FALLBACK_MOVIES.slice(0, 5).map((movie) => ({
    $id: `fallback-${movie.id}`,
    movie_id: movie.id,
    title: movie.title,
    poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
    movie
}));
