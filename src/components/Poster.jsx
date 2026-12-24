import { posterUrl } from "../tmdb";

/**
 * Renders either a live TMDB poster <img> or a top-anchored cropped tile from
 * the showcase poster sheet with zero distortion and no overflowing SVG child.
 */
const Poster = ({ movie, size = "w500", alt = "", className = "", loading = "lazy", onReady }) => {
    if (movie?.crop) {
        const { sheet, sheetW, sheetH, x, y, w, h } = movie.crop;
        const style = {
            aspectRatio: `${w} / ${h}`,
            backgroundImage: `url("${sheet}")`,
            backgroundSize: `${((sheetW / w) * 100).toFixed(3)}% ${((sheetH / h) * 100).toFixed(3)}%`,
            backgroundPosition: `${((x / (sheetW - w)) * 100).toFixed(3)}% ${((y / (sheetH - h)) * 100).toFixed(3)}%`
        };

        return (
            <span
                className={`poster-tile ${className}`.trim()}
                style={style}
                role={alt ? "img" : undefined}
                aria-label={alt || undefined}
                aria-hidden={alt ? undefined : "true"}
            />
        );
    }

    const src = movie?.poster_url || posterUrl(movie?.poster_path, size);
    return (
        <img
            className={className || undefined}
            src={src}
            alt={alt}
            loading={loading}
            decoding="async"
            draggable="false"
            onLoad={onReady}
        />
    );
};

export default Poster;
