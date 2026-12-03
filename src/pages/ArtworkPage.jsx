import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getArtwork } from "../api";

export function ArtworkPage({ favorites, toggleFavorite }) {
  const { id } = useParams();
  const location = useLocation();
  const initialArtwork = location.state?.artwork || null;

  const [artwork, setArtwork] = useState(initialArtwork);
  const [loading, setLoading] = useState(!initialArtwork);

  useEffect(() => {
    if (initialArtwork && initialArtwork.id === String(id)) {
      setArtwork(initialArtwork);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    getArtwork(id).then((data) => {
      if (cancelled) return;
      setArtwork(data);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id, initialArtwork]);

  if (loading) {
    return (
      <main className="page">
        <p className="notice">Загружаем экспонат...</p>
      </main>
    );
  }

  if (!artwork) return null;

  const isSaved = favorites.some((item) => item.id === artwork.id);

  return (
    <main className="page detail-page">
      <Link to="/" className="back-link">
        ← Назад на выставку
      </Link>

      <div className="detail-layout">
        <div className="detail-media">
          <img src={artwork.image} alt={artwork.title} />
        </div>

        <div className="detail-info">
          <span className="detail-tag">{artwork.department}</span>
          <h1>{artwork.title}</h1>
          <p className="detail-artist">
            {artwork.artist} · {artwork.date}
          </p>

          <p className="detail-desc">{artwork.description}</p>

          <dl className="detail-specs">
            <div>
              <dt>Техника</dt>
              <dd>{artwork.medium}</dd>
            </div>
            <div>
              <dt>Источник</dt>
              <dd>{artwork.source}</dd>
            </div>
          </dl>

          <button
            type="button"
            className={`detail-fav ${isSaved ? "saved" : ""}`}
            onClick={() => toggleFavorite(artwork)}
          >
            {isSaved ? "♥ В избранном" : "♡ Добавить в избранное"}
          </button>
        </div>
      </div>
    </main>
  );
}
