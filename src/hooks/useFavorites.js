import { useEffect, useState } from "react";

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("exhibition-favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("exhibition-favorites", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (artwork) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === artwork.id);
      if (exists) return prev.filter((item) => item.id !== artwork.id);
      return [artwork, ...prev];
    });
  };

  return { favorites, toggleFavorite };
}
