/**
 * Örnek saha WGS84 referansı.
 * originLat/Lng → maden gridinde (originMineX, originMineY).
 * X artışı doğu, Y artışı kuzey (metre).
 */
export const geoAnchor = {
  label: 'Kuyu ağzı / saha referansı',
  originLat: 41.45612,
  originLng: 31.78945,
  originMineX: 35,
  originMineY: 130,
}

/** Demo yürüyüş yolu (maden grid metre) — Kat −10 m galerileri. */
export const demoWalkPath = [
  { x: 35, y: 130 },
  { x: 80, y: 130 },
  { x: 150, y: 130 },
  { x: 190, y: 130 },
  { x: 100, y: 180 },
  { x: 100, y: 160 },
  { x: 100, y: 130 },
  { x: 60, y: 130 },
]
