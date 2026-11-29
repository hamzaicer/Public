import type { ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { MovieGrid } from "../components/MovieGrid";
import {
  GENRES,
  YEARS,
  genreToSlug,
  getByGenre,
  getByYear,
  getFilms,
  getMostWatched,
  getSeries,
  searchMovies,
  slugToGenre,
} from "../data/movies";

function PageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="container" style={{ paddingBottom: "2.5rem" }}>
      <div className="page-hero">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function FilmsPage() {
  return (
    <PageShell title="Filmler" subtitle="Tüm film kataloğu">
      <MovieGrid movies={getFilms()} />
    </PageShell>
  );
}

export function SeriesPage() {
  return (
    <PageShell title="Diziler" subtitle="Dizi bölümleri — demo içerik">
      <MovieGrid movies={getSeries()} emptyText="Henüz dizi eklenmedi." />
    </PageShell>
  );
}

export function MostWatchedPage() {
  return (
    <PageShell title="En Çok İzlenen" subtitle="Popülerliğe göre sıralandı">
      <MovieGrid movies={getMostWatched()} />
    </PageShell>
  );
}

export function GenresPage() {
  return (
    <PageShell title="Türler" subtitle="Kategorilere göz at">
      <div className="genre-row">
        {GENRES.map((g) => (
          <Link key={g} className="chip" to={`/tur/${genreToSlug(g)}`}>
            {g}
          </Link>
        ))}
      </div>
      <div className="genre-row" style={{ marginTop: "0.25rem" }}>
        {YEARS.map((y) => (
          <Link key={y} className="chip" to={`/yil/${y}`}>
            {y}
          </Link>
        ))}
      </div>
    </PageShell>
  );
}

export function GenrePage() {
  const { slug } = useParams();
  const genre = slug ? slugToGenre(slug) : undefined;

  if (!genre) {
    return (
      <PageShell title="Tür bulunamadı">
        <div className="empty-state">
          Geçersiz kategori. <Link to="/turler">Türlere dön</Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={genre} subtitle={`${genre} türündeki içerikler`}>
      <div className="genre-row">
        {GENRES.map((g) => (
          <Link
            key={g}
            className={`chip${g === genre ? " active" : ""}`}
            to={`/tur/${genreToSlug(g)}`}
          >
            {g}
          </Link>
        ))}
      </div>
      <MovieGrid movies={getByGenre(genre)} />
    </PageShell>
  );
}

export function YearPage() {
  const { year: yearParam } = useParams();
  const year = Number(yearParam);

  if (!Number.isFinite(year)) {
    return (
      <PageShell title="Yıl bulunamadı">
        <div className="empty-state">
          Geçersiz yıl. <Link to="/turler">Geri dön</Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={`${year} Filmleri`} subtitle={`${year} yılına ait içerikler`}>
      <div className="genre-row">
        {YEARS.map((y) => (
          <Link
            key={y}
            className={`chip${y === year ? " active" : ""}`}
            to={`/yil/${y}`}
          >
            {y}
          </Link>
        ))}
      </div>
      <MovieGrid movies={getByYear(year)} />
    </PageShell>
  );
}

export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const results = searchMovies(q);

  return (
    <PageShell
      title="Arama"
      subtitle={q ? `“${q}” için sonuçlar` : "Bir anahtar kelime girin"}
    >
      <MovieGrid
        movies={results}
        emptyText={
          q
            ? "Sonuç bulunamadı. Farklı bir arama deneyin."
            : "Aramak için üstteki arama kutusunu kullanın."
        }
      />
    </PageShell>
  );
}
