import { HashRouter, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { useFavorites } from "./hooks/useFavorites";
import { ArtworkPage } from "./pages/ArtworkPage";
import { GalleryPage } from "./pages/GalleryPage";
import "./App.css";

export default function App() {
  const { favorites, toggleFavorite } = useFavorites();

  return (
    <HashRouter>
      <div className="layout">
        <Header favoritesCount={favorites.length} />

        <Routes>
          <Route
            path="/"
            element={
              <GalleryPage
                favorites={favorites}
                toggleFavorite={toggleFavorite}
              />
            }
          />
          <Route
            path="/favorites"
            element={
              <GalleryPage
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                onlyFavorites
              />
            }
          />
          <Route
            path="/artwork/:id"
            element={
              <ArtworkPage
                favorites={favorites}
                toggleFavorite={toggleFavorite}
              />
            }
          />
        </Routes>
      </div>
    </HashRouter>
  );
}