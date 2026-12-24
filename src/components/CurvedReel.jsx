import { useEffect, useRef } from "react";
import Poster from "./Poster";
import { ratingOf } from "../tmdb";

// Geometry in design units (1440-wide frame on desktop, 640 on phones).
const PITCH = 196;
const RADIUS = 706;
const SPEED = 46; // auto drift, units per second (right → left)
const MIN_CARDS = 16;
const MAX_D = 1.25;

const fmt = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

const roundedQuad = (pts, r) => {
    let d = "";
    for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const a = pts[(i + pts.length - 1) % pts.length];
        const b = pts[(i + 1) % pts.length];
        const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1;
        const lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
        const ra = Math.min(r, la / 2);
        const rb = Math.min(r, lb / 2);
        const p1 = [p[0] + ((a[0] - p[0]) * ra) / la, p[1] + ((a[1] - p[1]) * ra) / la];
        const p2 = [p[0] + ((b[0] - p[0]) * rb) / lb, p[1] + ((b[1] - p[1]) * rb) / lb];
        d += `${i === 0 ? "M" : "L"}${fmt(p1)}Q${fmt(p)} ${fmt(p2)}`;
    }
    return `${d}Z`;
};

const unitFor = (width) =>
    width <= 820 ? width / 640 : Math.min(width / 1440, window.innerHeight / 1080);

const CurvedReel = ({ movies, onSelect }) => {
    const bandRef = useRef(null);
    const cardRefs = useRef([]);
    const motion = useRef({ offset: 0, vel: 0, dragging: false, u: 1 });

    const count = movies.length ? Math.max(MIN_CARDS, movies.length) : 0;
    const items = Array.from({ length: count }, (_, i) => movies[i % movies.length]);

    useEffect(() => {
        if (!count) return;
        const band = bandRef.current;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const loop = count * PITCH;
        const s = motion.current;
        let raf;
        let prev = performance.now();

        const tick = (now) => {
            const dt = Math.min(0.05, (now - prev) / 1000);
            prev = now;

            const W = band.clientWidth;
            const H = band.clientHeight;
            const u = unitFor(W);
            s.u = u;

            if (!s.dragging) {
                if (Math.abs(s.vel) > 2) {
                    s.offset += s.vel * dt;
                    s.vel *= Math.pow(0.05, dt);
                } else {
                    s.vel = 0;
                    if (!reduce && !document.hidden) s.offset -= SPEED * dt;
                }
            }

            for (let i = 0; i < count; i++) {
                const el = cardRefs.current[i];
                if (!el) continue;

                const t = ((((i * PITCH + s.offset) % loop) + loop) % loop) - loop / 2;
                const x = t * (1 + 0.083 * (t / RADIUS) ** 2);

                if (Math.abs(x) * u > W / 2 + 420 * u) {
                    el.style.visibility = "hidden";
                    continue;
                }
                el.style.visibility = "";

                const d = Math.min(Math.abs(x) / RADIUS, MAX_D);
                const w = 170 + 48 * d * d;
                const xl = x - w / 2;
                const xr = x + w / 2;
                const ql = Math.min(Math.abs(xl) / RADIUS, MAX_D);
                const qr = Math.min(Math.abs(xr) / RADIUS, MAX_D);
                const hl = 280 + 92 * ql ** 2.6;
                const hr = 280 + 92 * qr ** 2.6;
                const hMax = Math.max(hl, hr);
                const yc = -12 * d * d;

                const bw = w * u;
                const bh = hMax * u;
                const topL = ((hMax - hl) / 2) * u;
                const topR = ((hMax - hr) / 2) * u;

                el.style.width = `${bw}px`;
                el.style.height = `${bh}px`;
                el.style.transform = `translate3d(${W / 2 + xl * u}px, ${
                    H / 2 + (yc - hMax / 2) * u
                }px, 0)`;
                el.style.clipPath = `path("${roundedQuad(
                    [
                        [0, topL],
                        [bw, topR],
                        [bw, bh - topR],
                        [0, bh - topL]
                    ],
                    15 * u
                )}")`;
            }

            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [count]);

    const drag = useRef({ lastX: 0, lastT: 0, moved: 0, index: null });

    const onPointerDown = (e) => {
        if (e.button !== 0) return;
        const s = motion.current;
        const card = e.target.closest("[data-index]");
        drag.current = {
            lastX: e.clientX,
            lastT: performance.now(),
            moved: 0,
            index: card ? Number(card.dataset.index) : null
        };
        s.dragging = true;
        s.vel = 0;
        bandRef.current.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
        const s = motion.current;
        if (!s.dragging) return;
        const g = drag.current;
        const now = performance.now();
        const dx = e.clientX - g.lastX;
        const dt = Math.max(1, now - g.lastT) / 1000;
        s.offset += dx / s.u;
        s.vel = 0.8 * (dx / s.u / dt) + 0.2 * s.vel;
        g.moved += Math.abs(dx);
        g.lastX = e.clientX;
        g.lastT = now;
    };

    const onPointerUp = () => {
        const s = motion.current;
        if (!s.dragging) return;
        s.dragging = false;
        const g = drag.current;
        if (performance.now() - g.lastT > 90) s.vel = 0;
        if (g.moved < 6 && g.index !== null) {
            s.vel = 0;
            onSelect(items[g.index]);
        }
    };

    if (!count) return null;

    return (
        <div
            ref={bandRef}
            className="reel"
            aria-hidden="true"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
        >
            {items.map((movie, i) => (
                <div
                    key={`${movie.id}-${i}`}
                    ref={(el) => (cardRefs.current[i] = el)}
                    className="reel-card"
                    data-index={i}
                >
                    <Poster
                        movie={movie}
                        size="w342"
                        loading="eager"
                        onReady={(e) => e.currentTarget.classList?.add("is-loaded")}
                    />
                    <span className="reel-chip">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.5 2.9 1.1-6.1-4.4-4.3 6.1-.9z" />
                        </svg>
                        {ratingOf(movie.vote_average)}
                    </span>
                </div>
            ))}
        </div>
    );
};

export default CurvedReel;
