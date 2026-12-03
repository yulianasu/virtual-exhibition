import { Link, useLocation } from "react-router-dom";

export function Header({ favoritesCount }) {
  const location = useLocation();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-name">Собрание</span>
          <span className="brand-sub">виртуальная галерея</span>
        </Link>

        <nav className="nav-tabs">
          <Link
            to="/"
            className={`nav-tab ${location.pathname === "/" ? "active" : ""}`}
          >
            Выставка
          </Link>
          <Link
            to="/favorites"
            className={`nav-tab ${
              location.pathname === "/favorites" ? "active" : ""
            }`}
          >
            Избранное ({favoritesCount})
          </Link>
        </nav>
      </div>
    </header>
  );
}
