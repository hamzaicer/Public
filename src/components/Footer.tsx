import { Link } from "react-router-dom";
import { GENRES, YEARS, genreToSlug } from "../data/movies";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-brand">
              ARENA<span>HD</span>
            </p>
            <p className="footer-copy">
              Demo film portalı. Tüm içerikler örnek veridir; gerçek yayın veya indirme
              sunulmaz.
            </p>
          </div>
          <div className="footer-col">
            <h4>Türler</h4>
            {GENRES.slice(0, 8).map((g) => (
              <Link key={g} to={`/tur/${genreToSlug(g)}`}>
                {g}
              </Link>
            ))}
          </div>
          <div className="footer-col">
            <h4>Yıllar</h4>
            {YEARS.slice(0, 8).map((y) => (
              <Link key={y} to={`/yil/${y}`}>
                {y} Filmleri
              </Link>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Arena HD — Demo arayüz</span>
          <span>Film izle · HD Film izle</span>
        </div>
      </div>
    </footer>
  );
}
