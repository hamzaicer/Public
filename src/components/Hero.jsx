export default function Hero({ onEnter, compact }) {
  if (compact) {
    return (
      <header className="app-chrome">
        <div className="chrome-brand">
          <span className="brand">OYUK</span>
          <span className="chrome-sub">0…−50 m · kaynak tespiti</span>
        </div>
        <button type="button" className="btn-ghost chrome-jump" onClick={onEnter}>
          Çalışma alanına
        </button>
      </header>
    )
  }

  return (
    <header className="hero hero-compact">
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
        <h1>Koordinat gir, yeraltını gör.</h1>
        <p className="lede">
          Plan, kesit ve galeri görünümü aynı yerde — az kaydırma, hızlı sorgu.
        </p>
        <div className="cta-row">
          <button type="button" className="btn-primary" onClick={onEnter}>
            Çalışmaya başla
          </button>
        </div>
      </div>
    </header>
  )
}
