import type { Genre, Movie } from "../types";

export const GENRES: Genre[] = [
  "Aksiyon",
  "Macera",
  "Komedi",
  "Dram",
  "Korku",
  "Gerilim",
  "Bilim Kurgu",
  "Fantastik",
  "Romantik",
  "Suç",
  "Savaş",
  "Animasyon",
  "Belgesel",
  "Gizem",
];

export const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

export const movies: Movie[] = [
  {
    id: "1",
    slug: "gece-kusagi",
    title: "Gece Kuşağı",
    originalTitle: "Night Circuit",
    year: 2026,
    rating: 7.4,
    duration: 118,
    genres: ["Aksiyon", "Gerilim"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Bir siber güvenlik uzmanı, şehirdeki enerji şebekesini ele geçiren gölge bir ağı çözmek için eski bir ortakla yeniden bir araya gelir. Her adımda zaman daralır.",
    director: "Deniz Karaman",
    cast: ["Efe Yılmaz", "Selin Arı", "Murat Solmaz"],
    posterHue: 210,
    posterAccent: "#1e90ff",
    views: 18420,
    isNew: true,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#0a1628,#1a3a5c 50%,#0d2137)",
  },
  {
    id: "2",
    slug: "kum-ve-ates",
    title: "Kum ve Ateş",
    originalTitle: "Sand & Ember",
    year: 2026,
    rating: 6.9,
    duration: 132,
    genres: ["Macera", "Dram"],
    audio: "Dublaj",
    synopsis:
      "Çölün ortasında kaybolan bir keşif ekibi, hayatta kalmak için hem doğayla hem de kendi sırlarıyla yüzleşmek zorunda kalır.",
    director: "Lara Demir",
    cast: ["Can Berk", "Aylin Su", "Rıza Koç"],
    posterHue: 25,
    posterAccent: "#e67e22",
    views: 22100,
    isNew: true,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#2a1408,#8b4513 45%,#1a0c06)",
  },
  {
    id: "3",
    slug: "sessiz-liman",
    title: "Sessiz Liman",
    originalTitle: "Quiet Harbor",
    year: 2025,
    rating: 8.1,
    duration: 104,
    genres: ["Dram", "Gizem"],
    audio: "Altyazılı",
    synopsis:
      "Küçük bir sahil kasabasına dönen savcı, yıllar önce kapanan bir kayıp davasının yeniden açıldığını keşfeder.",
    director: "Mert Uslu",
    cast: ["Nazlı Er", "Hakan Polat", "İpek Tan"],
    posterHue: 200,
    posterAccent: "#4aa3c7",
    views: 35600,
    isNew: false,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#061018,#143447 50%,#0a1c28)",
  },
  {
    id: "4",
    slug: "kirmizi-ayna",
    title: "Kırmızı Ayna",
    originalTitle: "Crimson Mirror",
    year: 2025,
    rating: 6.5,
    duration: 97,
    genres: ["Korku", "Gerilim"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Eski bir apartmana taşınan çift, aynalarda görünen gölgelerin yalnızca yansıma olmadığını fark eder.",
    director: "Seda Öztürk",
    cast: ["Burak Çetin", "Melis Kara", "Onur Şen"],
    posterHue: 350,
    posterAccent: "#c0392b",
    views: 41200,
    isNew: true,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#1a0508,#5c1018 50%,#120408)",
  },
  {
    id: "5",
    slug: "orbit-42",
    title: "Orbit 42",
    originalTitle: "Orbit 42",
    year: 2026,
    rating: 7.8,
    duration: 141,
    genres: ["Bilim Kurgu", "Macera"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Dünya yörüngesindeki terk edilmiş bir istasyonda uyanan mürettebat, geri dönüş yolunun kilitli olduğunu görür.",
    director: "Jonas Hale",
    cast: ["Maya Reed", "Tom Ruiz", "Lina Park"],
    posterHue: 265,
    posterAccent: "#7c5cff",
    views: 28900,
    isNew: true,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#0b0618,#2a1850 50%,#0e0a20)",
  },
  {
    id: "6",
    slug: "son-perde",
    title: "Son Perde",
    originalTitle: "Final Curtain",
    year: 2024,
    rating: 7.2,
    duration: 110,
    genres: ["Dram", "Romantik"],
    audio: "Dublaj",
    synopsis:
      "Emekli bir tiyatro oyuncusu, kariyerini bitiren skandalın ardından sahneye son bir kez çıkmaya karar verir.",
    director: "Ayşe Güler",
    cast: ["Kemal Acar", "Defne Yol", "Serkan Bilgin"],
    posterHue: 320,
    posterAccent: "#d46a9a",
    views: 19800,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#1a0a14,#4a2038 50%,#120810)",
  },
  {
    id: "7",
    slug: "demir-yurek",
    title: "Demir Yürek",
    originalTitle: "Iron Heart",
    year: 2025,
    rating: 6.8,
    duration: 125,
    genres: ["Aksiyon", "Savaş"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Sınır hattında mahsur kalan bir birlik, düşman hatlarını aşmak için imkânsız bir kaçış planı kurar.",
    director: "Volkan Er",
    cast: ["Arda Koç", "Pelin Ak", "Yusuf Demir"],
    posterHue: 15,
    posterAccent: "#b85c38",
    views: 50300,
    isNew: false,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#1a1008,#4a2a14 50%,#120c06)",
  },
  {
    id: "8",
    slug: "golge-sehir",
    title: "Gölge Şehir",
    originalTitle: "Shadow City",
    year: 2024,
    rating: 7.6,
    duration: 128,
    genres: ["Suç", "Gerilim"],
    audio: "Altyazılı",
    synopsis:
      "Yeraltı dünyasında yükselen bir muhbir, hem polisi hem de eski patronlarını aynı anda idare etmek zorunda kalır.",
    director: "Rami Cohen",
    cast: ["Leo Grant", "Sofia Marin", "Erik Voss"],
    posterHue: 230,
    posterAccent: "#5b7cfa",
    views: 44700,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#080a14,#1a2440 50%,#0a0e18)",
  },
  {
    id: "9",
    slug: "yildiz-tozu",
    title: "Yıldız Tozu",
    originalTitle: "Stardust Trail",
    year: 2023,
    rating: 8.4,
    duration: 95,
    genres: ["Animasyon", "Fantastik"],
    audio: "Dublaj",
    synopsis:
      "Küçük bir kız, kaybolan yıldızları geri getirmek için gökyüzüne uzanan bir yolculuğa çıkar.",
    director: "Hana Mori",
    cast: ["Ses: Elif Nur", "Ses: Barış Öz", "Ses: Mina Kaya"],
    posterHue: 45,
    posterAccent: "#f1c40f",
    views: 67200,
    isNew: false,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#120e28,#3a2860 40%,#1a1040)",
  },
  {
    id: "10",
    slug: "buzul-kodu",
    title: "Buzul Kodu",
    originalTitle: "Glacier Code",
    year: 2025,
    rating: 7.0,
    duration: 116,
    genres: ["Bilim Kurgu", "Gizem"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Antarktika’daki araştırma üssünde bulunan antik bir sinyal, dünyanın dengesini tehdit eden bir sır açığa çıkarır.",
    director: "Nora Blake",
    cast: ["Chris Dane", "Amira Sol", "Kenji Ito"],
    posterHue: 190,
    posterAccent: "#48c9b0",
    views: 31500,
    isNew: true,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#061820,#0e3a48 50%,#041018)",
  },
  {
    id: "11",
    slug: "kahkaha-kulubu",
    title: "Kahkaha Kulübü",
    originalTitle: "Laugh Club",
    year: 2024,
    rating: 6.3,
    duration: 102,
    genres: ["Komedi"],
    audio: "Dublaj",
    synopsis:
      "Başarısız bir stand-up komedyeni, sahte bir kulüp kurarak hayatını toparlamaya çalışır — ta ki işler kontrolden çıkana kadar.",
    director: "Emre Şahin",
    cast: ["Tolga Akın", "Zeynep Nur", "Ali Vural"],
    posterHue: 55,
    posterAccent: "#f39c12",
    views: 27400,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#1a1408,#5a3a10 50%,#120e06)",
  },
  {
    id: "12",
    slug: "sonsuz-bahar",
    title: "Sonsuz Bahar",
    originalTitle: "Endless Spring",
    year: 2023,
    rating: 7.9,
    duration: 108,
    genres: ["Romantik", "Dram"],
    audio: "Altyazılı",
    synopsis:
      "İki eski sevgili, bir düğün organizasyonunda yeniden karşılaşır ve yıllardır konuşulmayan gerçekler su yüzüne çıkar.",
    director: "Clara Weiss",
    cast: ["Anna Holt", "Marco Silva", "Julia Ren"],
    posterHue: 330,
    posterAccent: "#e91e8c",
    views: 38900,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#1a0814,#502038 50%,#120610)",
  },
  {
    id: "13",
    slug: "karanlik-oda",
    title: "Karanlık Oda",
    originalTitle: "Dark Room",
    year: 2026,
    rating: 6.1,
    duration: 91,
    genres: ["Korku"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Bir fotoğrafçı, müşterilerinin negatiflerinde asla çekmediği yüzler görünce stüdyosunu kapatmak ister — ama kapılar artık açılmaz.",
    director: "İrem Yalçın",
    cast: ["Gökhan Ateş", "Sude Er", "Taner Kılıç"],
    posterHue: 0,
    posterAccent: "#8e1b1b",
    views: 15600,
    isNew: true,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#100808,#301010 50%,#080404)",
  },
  {
    id: "14",
    slug: "ruzgarin-cocuklari",
    title: "Rüzgarın Çocukları",
    originalTitle: "Children of Wind",
    year: 2022,
    rating: 8.0,
    duration: 113,
    genres: ["Dram", "Belgesel"],
    audio: "Altyazılı",
    synopsis:
      "Anadolu’nun yüksek yaylalarında yaşayan bir ailenin dört mevsimlik hikâyesi; gelenek, göç ve umut iç içe.",
    director: "Halil Aksoy",
    cast: ["Belgesel kadrosu"],
    posterHue: 95,
    posterAccent: "#27ae60",
    views: 22150,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#0a180c,#1e4020 50%,#081208)",
  },
  {
    id: "15",
    slug: "neon-sokaklar",
    title: "Neon Sokaklar",
    originalTitle: "Neon Streets",
    year: 2025,
    rating: 7.3,
    duration: 119,
    genres: ["Aksiyon", "Suç"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Gece yarısı koşan bir kurye, yanlış paketi teslim edince şehrin en tehlikeli çetesinin hedefi olur.",
    director: "Kai Nakamura",
    cast: ["Jin Park", "Sara Cole", "Vince Orr"],
    posterHue: 300,
    posterAccent: "#ff2d95",
    views: 48100,
    isNew: false,
    isFeatured: true,
    trailerGradient: "linear-gradient(135deg,#120018,#3a1040 50%,#0e0014)",
  },
  {
    id: "16",
    slug: "altin-pusula",
    title: "Altın Pusula",
    originalTitle: "Golden Compass Run",
    year: 2024,
    rating: 6.7,
    duration: 122,
    genres: ["Macera", "Fantastik"],
    audio: "Dublaj",
    synopsis:
      "Eski bir harita, üç yabancıyı unutulmuş bir adaya götürür; hazinenin bedeli sandıklarından daha ağırdır.",
    director: "Pietro Rossi",
    cast: ["Elena Costa", "Jack Byrne", "Omar Farid"],
    posterHue: 40,
    posterAccent: "#d4a017",
    views: 26300,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#1a1406,#4a3810 50%,#100c04)",
  },
  {
    id: "17",
    slug: "beyaz-gurultu",
    title: "Beyaz Gürültü",
    originalTitle: "White Noise Protocol",
    year: 2026,
    rating: 7.1,
    duration: 106,
    genres: ["Gerilim", "Gizem"],
    audio: "Altyazılı",
    synopsis:
      "Bir radyo istasyonunda duyulan boğuk sinyaller, dinleyenlerin anılarını silmeye başlar.",
    director: "Freya Lind",
    cast: ["Noah Keller", "Iris Moon", "Paul Reyes"],
    posterHue: 220,
    posterAccent: "#7f8c8d",
    views: 14200,
    isNew: true,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#101418,#2a3038 50%,#0c1014)",
  },
  {
    id: "18",
    slug: "kuzey-hatti",
    title: "Kuzey Hattı",
    originalTitle: "Northern Line",
    year: 2023,
    rating: 7.5,
    duration: 134,
    genres: ["Dram", "Savaş"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Savaşın son günlerinde bir tren hattını koruyan gönüllüler, sivil bir kafileyi güvenli bölgeye ulaştırmaya çalışır.",
    director: "Andrei Volkov",
    cast: ["Ivan Petrov", "Mila Horvat", "Erik Lund"],
    posterHue: 160,
    posterAccent: "#1abc9c",
    views: 33600,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#081410,#1a3028 50%,#060e0c)",
  },
  {
    id: "19",
    slug: "peri-bahcesi",
    title: "Peri Bahçesi",
    originalTitle: "Fairy Garden",
    year: 2025,
    rating: 8.2,
    duration: 88,
    genres: ["Animasyon", "Macera"],
    audio: "Dublaj",
    synopsis:
      "Bahçesindeki minik yaratıklarla arkadaş olan bir çocuk, mahalleyi yok edecek bir inşaat projesine karşı koyar.",
    director: "Yui Sato",
    cast: ["Ses: Ece Demir", "Ses: Kaan Öztürk"],
    posterHue: 130,
    posterAccent: "#2ecc71",
    views: 51900,
    isNew: true,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#0c1a10,#244828 50%,#08140c)",
  },
  {
    id: "20",
    slug: "son-tanik",
    title: "Son Tanık",
    originalTitle: "Last Witness",
    year: 2022,
    rating: 7.7,
    duration: 121,
    genres: ["Suç", "Dram"],
    audio: "Altyazılı",
    synopsis:
      "Bir dava avukatı, tek tanığın ifadesinin uydurma olduğunu kanıtlamak için yarışa girer.",
    director: "Helen Park",
    cast: ["David Cho", "Rachel Kim", "Omar Hassan"],
    posterHue: 245,
    posterAccent: "#5dade2",
    views: 40800,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#0a0e18,#1c2840 50%,#080c14)",
  },
  {
    id: "21",
    slug: "atlas-guncesi",
    title: "Atlas Güncesi",
    originalTitle: "Atlas Diary",
    year: 2021,
    rating: 8.3,
    duration: 45,
    genres: ["Dram", "Gizem"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Bir arşiv memuru, kayıp bir kâşifin günlüğünü takip ederken her bölümde yeni bir kıta efsanesi ortaya çıkar.",
    director: "Serra Aydın",
    cast: ["Kerem Ak", "Lara Yılmaz", "Okan Demir"],
    posterHue: 175,
    posterAccent: "#16a085",
    views: 89200,
    isNew: false,
    isFeatured: true,
    isSeries: true,
    trailerGradient: "linear-gradient(135deg,#061816,#144038 50%,#041210)",
  },
  {
    id: "22",
    slug: "metro-hatlari",
    title: "Metro Hatları",
    originalTitle: "Metro Lines",
    year: 2024,
    rating: 7.4,
    duration: 42,
    genres: ["Gerilim", "Suç"],
    audio: "Dublaj",
    synopsis:
      "Gece vardiyasında çalışan metro güvenlik ekibi, yeraltında işlenen bir dizi cinayeti çözmeye çalışır.",
    director: "Berk Ünal",
    cast: ["İrem Kaya", "Mert Özkan", "Sibel Ar"],
    posterHue: 280,
    posterAccent: "#9b59b6",
    views: 76400,
    isNew: false,
    isFeatured: false,
    isSeries: true,
    trailerGradient: "linear-gradient(135deg,#100818,#2c1840 50%,#0c0614)",
  },
  {
    id: "23",
    slug: "uzak-ada",
    title: "Uzak Ada",
    originalTitle: "Far Island",
    year: 2020,
    rating: 6.9,
    duration: 115,
    genres: ["Macera", "Dram"],
    audio: "Altyazılı",
    synopsis:
      "Fırtınada karaya vuran bir yelkenli mürettebatı, haritalarda olmayan bir adada mahsur kalır.",
    director: "Tomás Alves",
    cast: ["Inês Costa", "Luis Ortega", "Eva Brandt"],
    posterHue: 185,
    posterAccent: "#3498db",
    views: 29700,
    isNew: false,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#061820,#145060 50%,#041018)",
  },
  {
    id: "24",
    slug: "sifir-noktasi",
    title: "Sıfır Noktası",
    originalTitle: "Ground Zero Hour",
    year: 2026,
    rating: 6.6,
    duration: 109,
    genres: ["Aksiyon", "Bilim Kurgu"],
    audio: "Dublaj & Altyazılı",
    synopsis:
      "Zamanı birkaç saniye geri alabilen bir ajan, her sıfırlamada daha kötü bir gelecek yaratır.",
    director: "Alex Rivera",
    cast: ["Jordan Lee", "Camille Frost", "Rex Allen"],
    posterHue: 355,
    posterAccent: "#e74c3c",
    views: 19850,
    isNew: true,
    isFeatured: false,
    trailerGradient: "linear-gradient(135deg,#180808,#401818 50%,#100404)",
  },
];

export function getMovieBySlug(slug: string): Movie | undefined {
  return movies.find((m) => m.slug === slug);
}

export function getFeatured(): Movie[] {
  return movies.filter((m) => m.isFeatured);
}

export function getNewReleases(): Movie[] {
  return [...movies].filter((m) => m.isNew).sort((a, b) => b.views - a.views);
}

export function getMostWatched(): Movie[] {
  return [...movies].sort((a, b) => b.views - a.views);
}

export function getByGenre(genre: Genre): Movie[] {
  return movies.filter((m) => m.genres.includes(genre));
}

export function getByYear(year: number): Movie[] {
  return movies.filter((m) => m.year === year);
}

export function getFilms(): Movie[] {
  return movies.filter((m) => !m.isSeries);
}

export function getSeries(): Movie[] {
  return movies.filter((m) => m.isSeries);
}

export function searchMovies(query: string): Movie[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return movies.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.originalTitle.toLowerCase().includes(q) ||
      m.genres.some((g) => g.toLowerCase().includes(q)) ||
      m.director.toLowerCase().includes(q) ||
      String(m.year).includes(q),
  );
}

export function getRelated(movie: Movie, limit = 6): Movie[] {
  return movies
    .filter(
      (m) =>
        m.id !== movie.id &&
        m.genres.some((g) => movie.genres.includes(g)),
    )
    .slice(0, limit);
}

export function genreToSlug(genre: string): string {
  return genre
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/\s+/g, "-");
}

export function slugToGenre(slug: string): Genre | undefined {
  return GENRES.find((g) => genreToSlug(g) === slug);
}
