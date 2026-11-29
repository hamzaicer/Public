export type AudioLabel = "Dublaj" | "Altyazılı" | "Dublaj & Altyazılı";

export type Genre =
  | "Aksiyon"
  | "Macera"
  | "Komedi"
  | "Dram"
  | "Korku"
  | "Gerilim"
  | "Bilim Kurgu"
  | "Fantastik"
  | "Romantik"
  | "Suç"
  | "Savaş"
  | "Animasyon"
  | "Belgesel"
  | "Gizem";

export interface Movie {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  year: number;
  rating: number;
  duration: number;
  genres: Genre[];
  audio: AudioLabel;
  synopsis: string;
  director: string;
  cast: string[];
  posterHue: number;
  posterAccent: string;
  views: number;
  isNew: boolean;
  isFeatured: boolean;
  isSeries?: boolean;
  trailerGradient: string;
}
