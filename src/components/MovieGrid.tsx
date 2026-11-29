import type { Movie } from "../types";
import { MovieCard } from "./MovieCard";

interface MovieGridProps {
  movies: Movie[];
  emptyText?: string;
}

export function MovieGrid({
  movies,
  emptyText = "Bu kriterlere uygun içerik bulunamadı.",
}: MovieGridProps) {
  if (movies.length === 0) {
    return <div className="empty-state">{emptyText}</div>;
  }

  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
