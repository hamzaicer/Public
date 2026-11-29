import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { HomePage } from "./pages/HomePage";
import {
  FilmsPage,
  GenrePage,
  GenresPage,
  MostWatchedPage,
  SearchPage,
  SeriesPage,
  YearPage,
} from "./pages/ListPages";
import { MovieDetailPage } from "./pages/MovieDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/filmler" element={<FilmsPage />} />
          <Route path="/diziler" element={<SeriesPage />} />
          <Route path="/en-cok-izlenen" element={<MostWatchedPage />} />
          <Route path="/turler" element={<GenresPage />} />
          <Route path="/tur/:slug" element={<GenrePage />} />
          <Route path="/yil/:year" element={<YearPage />} />
          <Route path="/ara" element={<SearchPage />} />
          <Route path="/film/:slug" element={<MovieDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
