import { useState, type FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const links = [
  { to: "/", label: "Ana Sayfa", end: true },
  { to: "/filmler", label: "Filmler" },
  { to: "/diziler", label: "Diziler" },
  { to: "/en-cok-izlenen", label: "En Çok İzlenen" },
  { to: "/turler", label: "Türler" },
];

export function Header() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    navigate(`/ara?q=${encodeURIComponent(q)}`);
  }

  const searchForm = (
    <form className="header-search" onSubmit={onSearch} role="search">
      <input
        type="search"
        placeholder="Film, dizi veya tür ara..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Ara"
      />
      <button type="submit" aria-label="Ara">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      </button>
    </form>
  );

  const nav = (
    <nav className="nav-links" aria-label="Ana menü">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) => (isActive ? "active" : undefined)}
          onClick={() => setOpen(false)}
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <div className="brand-mark">
              ARENA<span>HD</span>
            </div>
            <div className="brand-sub">Film</div>
          </Link>
          {nav}
          {searchForm}
          <button
            className="menu-toggle"
            type="button"
            aria-label="Menüyü aç"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </header>
      {open && (
        <div className="mobile-nav">
          <div className="container">
            {nav}
            {searchForm}
          </div>
        </div>
      )}
    </>
  );
}
