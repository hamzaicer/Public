import { geoAnchor } from '../data/geo.js'

const METERS_PER_DEG_LAT = 111_320

function metersPerDegLng(lat) {
  return METERS_PER_DEG_LAT * Math.cos((lat * Math.PI) / 180)
}

/** WGS84 → yerel maden grid (metre). */
export function latLngToMine(lat, lng, anchor = geoAnchor) {
  const dLat = lat - anchor.originLat
  const dLng = lng - anchor.originLng
  const northM = dLat * METERS_PER_DEG_LAT
  const eastM = dLng * metersPerDegLng(anchor.originLat)
  return {
    x: anchor.originMineX + eastM,
    y: anchor.originMineY + northM,
  }
}

/** Yerel maden grid → WGS84. */
export function mineToLatLng(x, y, anchor = geoAnchor) {
  const eastM = x - anchor.originMineX
  const northM = y - anchor.originMineY
  const lat = anchor.originLat + northM / METERS_PER_DEG_LAT
  const lng =
    anchor.originLng + eastM / metersPerDegLng(anchor.originLat)
  return { lat, lng }
}

export function formatLatLng(lat, lng, digits = 6) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return '—'
  return `${lat.toFixed(digits)}, ${lng.toFixed(digits)}`
}

/** Google Maps URL veya "lat, lng" metninden koordinat çıkar. */
export function parseMapsInput(raw) {
  if (!raw || typeof raw !== 'string') return null
  const text = raw.trim()

  const at = text.match(/@(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/)
  if (at) return { lat: Number(at[1]), lng: Number(at[2]) }

  const bang = text.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)
  if (bang) return { lat: Number(bang[1]), lng: Number(bang[2]) }

  const q = text.match(/[?&]q=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/)
  if (q) return { lat: Number(q[1]), lng: Number(q[2]) }

  const query = text.match(/[?&]query=(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/)
  if (query) return { lat: Number(query[1]), lng: Number(query[2]) }

  const plain = text.match(
    /^(-?\d{1,3}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)$/,
  )
  if (plain) return { lat: Number(plain[1]), lng: Number(plain[2]) }

  return null
}

export function googleMapsEmbedUrl(lat, lng, zoom = 18) {
  const q = `${lat},${lng}`
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${zoom}&hl=tr&output=embed`
}

export function googleMapsOpenUrl(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}&hl=tr`
}
