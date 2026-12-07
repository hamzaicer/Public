import { mineralMeta } from '../data/mine.js'
import { formatCoord } from '../lib/geometry.js'
import { formatLatLng, mineToLatLng } from '../lib/geo.js'

const STATUS_COPY = {
  'room-mineral': 'Oda içinde — yakında cevher var',
  'room-empty': 'Oda içinde — bu noktada kayıtlı damar yok',
  'rock-mineral': 'Kaya kütlesi — yakında cevher izi',
  rock: 'Kaya / boş alan — oda veya damar yok',
}

export default function ProbeResult({
  probe,
  levelLabel,
  live,
  depth,
  geoAnchor,
  compact = false,
}) {
  if (!probe) {
    return (
      <aside
        className={
          compact
            ? 'result-panel result-empty result-compact'
            : 'result-panel result-empty'
        }
      >
        <h2>Sonuç</h2>
        <p>
          {compact
            ? 'Nokta seçin veya koordinat sorgulayın.'
            : 'Haritadan bir nokta seçin, Google Maps koordinatı çekin veya GPS ile yürüyün. Oda içi konum burada güncellenir.'}
        </p>
      </aside>
    )
  }

  const room = probe.room
  const wgs = mineToLatLng(probe.x, probe.y, geoAnchor)
  const roomPos = probe.roomPosition

  return (
    <aside className={compact ? 'result-panel result-compact' : 'result-panel'}>
      <h2>Sonuç</h2>
      {live && <p className="live-badge">Canlı takip</p>}
      <p className="result-status">{STATUS_COPY[probe.status]}</p>

      <dl className="result-meta">
        <div>
          <dt>Maden X / Y</dt>
          <dd>
            <code>
              {formatCoord(probe.x)}, {formatCoord(probe.y)}
            </code>
          </dd>
        </div>
        <div>
          <dt>Kat</dt>
          <dd>{levelLabel}</dd>
        </div>
        <div>
          <dt>Google Maps</dt>
          <dd>
            <code>{formatLatLng(wgs.lat, wgs.lng)}</code>
          </dd>
        </div>
      </dl>

      {room ? (
        <div className="result-block">
          <h3>Oda / galeri konumu</h3>
          <p className="result-room-name">{room.name}</p>
          {roomPos && (
            <>
              <p className="result-room-kind">
                Odanın <strong>{roomPos.sector}</strong> tarafı · merkeze{' '}
                {roomPos.distToCenter.toFixed(1)} m
              </p>
              <p className="result-room-kind">{roomPos.label}</p>
            </>
          )}
          <p className="result-room-kind">
            {room.kind === 'chamber'
              ? 'Salon / oda'
              : room.kind === 'shaft'
                ? 'Kuyu bağlantısı'
                : 'Galeri / koridor'}
          </p>
          {!compact && (
            <svg
              className="room-thumb"
              viewBox={thumbViewBox(room.points)}
              aria-hidden="true"
            >
              <path
                d={room.points
                  .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`)
                  .join(' ')
                  .concat(' Z')}
                fill="rgba(240, 180, 41, 0.25)"
                stroke="#f0b429"
                strokeWidth="2"
              />
              <circle
                cx={probe.x}
                cy={probe.y}
                r="4"
                fill="#f3ebe0"
                stroke="#f0b429"
                strokeWidth="2"
              />
            </svg>
          )}
        </div>
      ) : (
        <div className="result-block">
          <h3>Oda / galeri</h3>
          <p>Bu koordinat bilinen bir odanın dışında.</p>
        </div>
      )}

      <div className="result-block">
        <h3>Yakındaki kaynaklar</h3>
        {probe.nearby.length === 0 ? (
          <p>45 m yarıçapta kayıtlı altın / gümüş / bakır yok.</p>
        ) : (
          <ul className="deposit-list">
            {probe.nearby.map((dep) => {
              const meta = mineralMeta[dep.type]
              return (
                <li key={dep.id}>
                  <span
                    className="swatch"
                    style={{ background: meta.color }}
                    aria-hidden="true"
                  />
                  <div>
                    <strong>
                      {meta.label}
                      {compact ? '' : ` — ${dep.label}`}
                    </strong>
                    <span>
                      {dep.grade} {dep.unit} · {dep.distance.toFixed(1)} m
                    </span>
                    {!compact && <span className="muted">{dep.note}</span>}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </aside>
  )
}

function thumbViewBox(points) {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const minX = Math.min(...xs) - 8
  const maxX = Math.max(...xs) + 8
  const minY = Math.min(...ys) - 8
  const maxY = Math.max(...ys) + 8
  return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`
}
