import { Link } from "react-router-dom";
import { HeroSlider } from "../components/HeroSlider";
import { MovieGrid } from "../components/MovieGrid";
import { Section } from "../components/Section";
import {
  GENRES,
  genreToSlug,
  getFeatured,
  getFilms,
  getMostWatched,
  getNewReleases,
  getSeries,
} from "../data/movies";

export function HomePage() {
  const featured = getFeatured();
  const newest = getNewReleases();
  const popular = getMostWatched().slice(0, 12);
  const films = getFilms().slice(0, 12);
  const series = getSeries();

  return (
    <>
      <HeroSlider movies={featured} />

      <div className="container" style={{ paddingTop: "1.5rem" }}>
        <div className="genre-row" aria-label="Popüler türler">
          {GENRES.slice(0, 10).map((g) => (
            <Link key={g} className="chip" to={`/tur/${genreToSlug(g)}`}>
              {g}
            </Link>
          ))}
        </div>
      </div>

      <Section title="Nette İlk" linkTo="/filmler" linkLabel="Tüm filmler">
        <MovieGrid movies={newest} />
      </Section>

      <Section title="En Çok İzlenen" linkTo="/en-cok-izlenen">
        <MovieGrid movies={popular} />
      </Section>

      <Section title="Filmler" linkTo="/filmler">
        <MovieGrid movies={films} />
      </Section>

      {series.length > 0 && (
        <Section title="Diziler" linkTo="/diziler">
          <MovieGrid movies={series} />
        </Section>
      )}

      <div style={{ height: "2rem" }} />
    </>
  );
}
