import { Link } from "react-router-dom";
import type { Movie } from "../types";
import { Poster } from "./Poster";

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  return (
    <Link to={`/film/${movie.slug}`} className="movie-card">
      <div className="poster-wrap">
        <div className="poster-badges">
          {movie.isNew && <span className="badge badge-new">Nette İlk</span>}
          <span className="badge badge-rating">★ {movie.rating.toFixed(1)}</span>
        </div>
        <Poster movie={movie} />
        <div className="poster-play">
          <div className="play-circle" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>
      <div className="card-meta">
        <div className="card-title">{movie.title}</div>
        <div className="card-sub">
          {movie.year} · {movie.audio}
        </div>
      </div>
    </Link>
  );
}
