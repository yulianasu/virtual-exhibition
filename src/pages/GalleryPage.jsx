import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getArtworks } from "../api";

const CATEGORIES = [
  "Все",
  "Живопись",
  "Архитектура и дизайн",
  "Скульптура",
  "Инсталляции",
];

export function GalleryPage({ favorites, toggleFavorite, onlyFavorites = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCategory = searchParams.get("cat") || "Все";

  const [inputValue, setInputValue] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(!onlyFavorites);
  const [isFallback, setIsFallback] = useState(false);

  const query = searchParams.get("q") || "";

  useEffect(() => {
    if (onlyFavorites) {
      setItems(favorites);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    getArtworks(query, category).then((result) => {
      if (cancelled) return;
      setItems(result.items);
      setIsFallback(result.isFallback);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [query, category, onlyFavorites, favorites]);

  const handleSearch = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (inputValue.trim()) {
      next.set("q", inputValue.trim());
    } else {
      next.delete("q");
    }
    setSearchParams(next);
  };

  const handleReset = () => {
    setInputValue("");
    setCategory("Все");
    setSearchParams({});
  };

  const handleCategory = (cat) => {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === "Все") {
      next.delete("cat");
    } else {
      next.set("cat", cat);
    }
    setSearchParams(next);
  };

  return (
    <main className="page">
      {!onlyFavorites ? (
        <section className="toolbar">
          <form className="search-row" onSubmit={handleSearch}>
            <div className="search-pill">
              <span className="search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Поиск по выставке (например, Monet, gold, portrait...)"
              />
              {inputValue && (
                <button
                  type="button"
                  className="clear-btn"
                  onClick={handleReset}
                >
                  ✕
                </button>
              )}
            </div>

            <button type="submit" className="search-submit">
              Найти
            </button>
          </form>

          <div className="chips-row">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? "active" : ""}`}
                onClick={() => handleCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {isFallback && (
            <p className="notice">
              Внешний каталог сейчас недоступен — показана кураторская подборка.
            </p>
          )}
        </section>
      ) : (
        <section className="favorites-head">
          <h1>Сохранённые экспонаты</h1>
          <p>Работы, которые вы добавили в личную подборку</p>
        </section>
      )}

      {loading ? (
        <div className="grid">
          {Array.from({ length: 8 }).map((_, index) => (
            <div className="card skeleton" key={index}>
              <div className="skeleton-img" />
              <div className="skeleton-line" />
              <div className="skeleton-line short" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <p>
            {onlyFavorites
              ? "В избранном пока пусто. Нажмите ♡ на любой карточке."
              : "По вашему запросу ничего не найдено."}
          </p>
          {!onlyFavorites && (
            <button type="button" className="chip active" onClick={handleReset}>
              Сбросить фильтры
            </button>
          )}
        </div>
      ) : (
        <div className="grid">
          {items.map((item) => {
            const isSaved = favorites.some((fav) => fav.id === item.id);
            return (
              <article className="card" key={item.id}>
                <div className="card-media">
                  <Link
                    to={`/artwork/${item.id}`}
                    state={{ artwork: item }}
                    className="card-img-link"
                  >
                    <img src={item.image} alt={item.title} loading="lazy" />
                  </Link>

                  <button
                    type="button"
                    className={`fav-btn ${isSaved ? "saved" : ""}`}
                    onClick={() => toggleFavorite(item)}
                    aria-label="Добавить в избранное"
                  >
                    {isSaved ? "♥" : "♡"}
                  </button>

                  <span className="avatar-badge" title={item.artist}>
                    {item.monogram}
                  </span>
                </div>

                <Link
                  to={`/artwork/${item.id}`}
                  state={{ artwork: item }}
                  className="card-body"
                >
                  <h2 className="card-title">{item.title}</h2>
                  <p className="card-meta">
                    {item.artist} · {item.date}
                  </p>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
