import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { genreToSlug } from "../data/movies";
import type { Movie } from "../types";

interface HeroSliderProps {
  movies: Movie[];
}

export function HeroSlider({ movies }: HeroSliderProps) {
  const slides = movies.slice(0, 5);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [slides.length]);

  if (slides.length === 0) return null;
  const movie = slides[index];

  return (
    <section className="hero" aria-label="Öne çıkan filmler">
      <div
        className="hero-bg"
        style={{ background: movie.trailerGradient }}
        key={movie.id}
      />
      <div className="hero-overlay" />
      <div className="container hero-content">
        <div className="hero-kicker">
          <span aria-hidden>●</span> Öne Çıkan
          {movie.isNew ? " · Nette İlk" : ""}
        </div>
        <h1 className="hero-title">{movie.title}</h1>
        <div className="hero-meta">
          <span className="rating">★ {movie.rating.toFixed(1)}</span>
          <span>{movie.year}</span>
          <span>{movie.duration} dk</span>
          <span>{movie.genres.join(" · ")}</span>
        </div>
        <p className="hero-desc">{movie.synopsis}</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to={`/film/${movie.slug}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            İzle
          </Link>
          <Link className="btn btn-ghost" to={`/tur/${genreToSlug(movie.genres[0])}`}>
            {movie.genres[0]}
          </Link>
        </div>
        <div className="hero-dots" role="tablist" aria-label="Slaytlar">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={i === index ? "active" : undefined}
              aria-label={`${s.title} slaytı`}
              aria-selected={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
