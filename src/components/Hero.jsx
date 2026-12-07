export default function Hero({ onEnter }) {
  return (
    <header className="hero">
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-tunnel" />
        <div className="hero-vein hero-vein-a" />
        <div className="hero-vein hero-vein-b" />
        <div className="hero-lamp" />
        <div className="hero-grain" />
      </div>

      <nav className="topbar">
        <span className="brand">OYUK</span>
        <span className="topbar-meta">yeraltı kaynak tespiti</span>
      </nav>

      <div className="hero-copy">
        <p className="brand-mark">OYUK</p>
        <h1>Koordinat gir, damarı ve odayı gör.</h1>
        <p className="lede">
          Yerel grid üzerinde X / Y ile yer tespiti yapın; altın, gümüş ve
          galeri şekillerini kat kat inceleyin.
        </p>
        <div className="cta-row">
          <button type="button" className="btn-primary" onClick={onEnter}>
            Haritayı aç
          </button>
          <a className="btn-ghost" href="#harita">
            Örnek sahaya in
          </a>
        </div>
      </div>
    </header>
  )
}
