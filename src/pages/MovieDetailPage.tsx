import { Link, useParams } from "react-router-dom";
import { MovieGrid } from "../components/MovieGrid";
import { Poster } from "../components/Poster";
import { Section } from "../components/Section";
import {
  genreToSlug,
  getMovieBySlug,
  getRelated,
} from "../data/movies";

export function MovieDetailPage() {
  const { slug } = useParams();
  const movie = slug ? getMovieBySlug(slug) : undefined;

  if (!movie) {
    return (
      <div className="container page-hero">
        <h1>İçerik bulunamadı</h1>
        <p>Aradığınız film veya dizi mevcut değil.</p>
        <p style={{ marginTop: "1rem" }}>
          <Link className="btn btn-primary" to="/">
            Ana sayfaya dön
          </Link>
        </p>
      </div>
    );
  }

  const related = getRelated(movie);

  return (
    <>
      <div className="container detail-layout">
        <div>
          <div className="player-shell">
            <div
              className="player-stage"
              style={{ background: movie.trailerGradient }}
            >
              <div className="player-ui">
                <div className="play-circle" style={{ margin: "0 auto" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <h2>{movie.title}</h2>
                <p>Demo oynatıcı — gerçek yayın yoktur</p>
                <button className="btn btn-primary" type="button">
                  Demo Oynat
                </button>
              </div>
            </div>
          </div>

          <div className="detail-info">
            <h1>{movie.title}</h1>
            <p className="detail-original">{movie.originalTitle}</p>
            <div className="detail-tags">
              <span className="tag gold">★ {movie.rating.toFixed(1)}</span>
              <span className="tag">{movie.year}</span>
              <span className="tag">{movie.duration} dk</span>
              <span className="tag">{movie.audio}</span>
              {movie.isSeries && <span className="tag">Dizi</span>}
              {movie.genres.map((g) => (
                <Link key={g} className="tag" to={`/tur/${genreToSlug(g)}`}>
                  {g}
                </Link>
              ))}
            </div>
            <p className="synopsis">{movie.synopsis}</p>
            <dl className="meta-grid">
              <dt>Yönetmen</dt>
              <dd>{movie.director}</dd>
              <dt>Oyuncular</dt>
              <dd>{movie.cast.join(", ")}</dd>
              <dt>İzlenme</dt>
              <dd>{movie.views.toLocaleString("tr-TR")}</dd>
            </dl>
            <div className="demo-banner">
              Bu sayfa örnek arayüzdür. Telifli içerik barındırılmaz veya
              yayınlanmaz.
            </div>
          </div>
        </div>

        <aside className="side-panel">
          <h3>Benzer İçerikler</h3>
          <div className="side-list">
            {related.map((m) => (
              <Link key={m.id} to={`/film/${m.slug}`} className="side-item">
                <div className="side-thumb">
                  <Poster movie={m} />
                </div>
                <div>
                  <strong>{m.title}</strong>
                  <span>
                    {m.year} · ★ {m.rating.toFixed(1)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>

      <Section title="Önerilenler">
        <MovieGrid movies={related} />
      </Section>
      <div style={{ height: "2rem" }} />
    </>
  );
}
