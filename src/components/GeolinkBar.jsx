import { formatCoord } from '../lib/geometry.js'
import { formatLatLng, mineToLatLng } from '../lib/geo.js'

/**
 * Micromine / Ariane tarzı geolink şeridi:
 * aynı istasyon plan · kesit · 3D · haritada ortak.
 */
export default function GeolinkBar({
  x,
  y,
  depth,
  levelLabel,
  roomName,
  geoAnchor,
  syncGen,
  activeTab,
  onJump,
}) {
  const wgs = mineToLatLng(x, y, geoAnchor)
  const metersBelow = Math.abs(Number(depth) || 0)

  const links = [
    { id: 'plan', label: 'Plan' },
    { id: 'yeralti', label: '3D' },
    { id: 'kesit', label: 'Kesit' },
    { id: 'konum', label: 'Harita' },
  ]

  return (
    <div className="geolink-bar" data-sync={syncGen}>
      <div className="geolink-station">
        <span className="geolink-tag">Geolink</span>
        <strong>
          İstasyon X {formatCoord(x)} · Y {formatCoord(y)}
        </strong>
        <span>
          {levelLabel} · yüzeyin {metersBelow} m altı
          {roomName ? ` · ${roomName}` : ''}
        </span>
        <span className="geolink-wgs">{formatLatLng(wgs.lat, wgs.lng)}</span>
      </div>
      <div className="geolink-jumps" role="group" aria-label="Bağlı görünümler">
        {links.map((l) => (
          <button
            key={l.id}
            type="button"
            className={
              activeTab === l.id ? 'geolink-jump active' : 'geolink-jump'
            }
            onClick={() => onJump?.(l.id)}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  )
}
