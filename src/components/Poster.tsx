import type { Movie } from "../types";

interface PosterProps {
  movie: Movie;
  className?: string;
}

export function Poster({ movie, className = "" }: PosterProps) {
  return (
    <div
      className={`poster ${className}`}
      style={{
        background: `linear-gradient(160deg, hsl(${movie.posterHue} 55% 18%), hsl(${movie.posterHue} 45% 8%) 55%, #050507)`,
      }}
      aria-hidden
    >
      <div
        className="poster-pattern"
        style={{
          backgroundColor: `${movie.posterAccent}22`,
        }}
      />
      <div className="poster-title">{movie.title}</div>
    </div>
  );
}
