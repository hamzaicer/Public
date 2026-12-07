/**
 * Örnek saha WGS84 referansı.
 * originLat/Lng → maden gridinde (originMineX, originMineY).
 * X artışı doğu, Y artışı kuzey (metre).
 */
export const geoAnchor = {
  label: 'Kuyu ağzı / saha referansı',
  originLat: 41.45612,
  originLng: 31.78945,
  originMineX: 40,
  originMineY: 130,
}

/** Demo yürüyüş yolu (maden grid metre) — GPS yokken kat planında dolaşma. */
export const demoWalkPath = [
  { x: 30, y: 130 },
  { x: 80, y: 130 },
  { x: 150, y: 130 },
  { x: 200, y: 130 },
  { x: 250, y: 120 },
  { x: 280, y: 110 },
  { x: 300, y: 130 },
  { x: 260, y: 160 },
  { x: 220, y: 165 },
  { x: 100, y: 180 },
  { x: 100, y: 160 },
  { x: 100, y: 130 },
]
