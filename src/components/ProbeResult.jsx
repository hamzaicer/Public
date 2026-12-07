import { mineralMeta } from '../data/mine.js'
import { formatCoord } from '../lib/geometry.js'
import { formatLatLng, mineToLatLng } from '../lib/geo.js'

const STATUS_COPY = {
  'room-mineral': 'Oda içinde — yakında cevher var',
  'room-tomb': 'Oda içinde — lahit / mezar işaretlendi',
  'room-empty': 'Oda içinde — bu noktada kayıtlı damar yok',
  'rock-mineral': 'Kaya kütlesi — yakında cevher izi',
  rock: 'Kaya / boş alan — oda veya damar yok',
}

const ROLE_TR = {
  enter: 'Giriş',
  exit: 'Çıkış',
  both: 'Giriş / çıkış',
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
  const metersBelow = Math.abs(Number(depth) || 0)
  const portals = probe.nearbyPortals || []
  const tombs = probe.nearbyTombs || []
  const dens = probe.density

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
          <dt>Yüzeyden</dt>
          <dd>
            <code>{metersBelow} m altı</code>
          </dd>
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
        </div>
      ) : (
        <div className="result-block">
          <h3>Oda / galeri</h3>
          <p>Bu koordinat bilinen bir odanın dışında.</p>
        </div>
      )}

      {dens && (
        <div className="result-block">
          <h3>Toprak / cevher yoğunluğu</h3>
          <p className="result-room-kind">
            <span
              className="swatch inline-swatch"
              style={{ background: mineralMeta[dens.type]?.color || '#6b5344' }}
            />
            {dens.label} · <strong>{dens.side}</strong> taraf ·{' '}
            {(dens.value * 100).toFixed(0)}%
          </p>
        </div>
      )}

      {portals.length > 0 && (
        <div className="result-block">
          <h3>Kapı / giriş-çıkış</h3>
          <ul className="deposit-list">
            {portals.map((p) => (
              <li key={p.id}>
                <span className="swatch door-swatch" aria-hidden="true" />
                <div>
                  <strong>
                    {ROLE_TR[p.role] || 'Kapı'} — {p.name}
                  </strong>
                  <span>
                    X {formatCoord(p.x)}, Y {formatCoord(p.y)} ·{' '}
                    {p.distance.toFixed(1)} m · {p.facing}
                  </span>
                  {!compact && <span className="muted">{p.note}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tombs.length > 0 && (
        <div className="result-block">
          <h3>Lahit / mezar</h3>
          <ul className="deposit-list">
            {tombs.map((t) => (
              <li key={t.id}>
                <span className="swatch tomb-swatch" aria-hidden="true" />
                <div>
                  <strong>Lahit — {t.name}</strong>
                  <span>
                    X {formatCoord(t.x)}, Y {formatCoord(t.y)} ·{' '}
                    {t.distance.toFixed(1)} m
                  </span>
                  {!compact && <span className="muted">{t.note}</span>}
                </div>
              </li>
            ))}
          </ul>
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
                      {dep.grade} {dep.unit} · {dep.distance.toFixed(1)} m ·
                      yüzeyin {metersBelow} m altı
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
