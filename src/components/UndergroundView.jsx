import { mineralMeta } from '../data/mine.js'
import { formatCoord } from '../lib/geometry.js'

/**
 * Koordinat / probe değişince yüklenen yeraltı birinci şahıs görünümü.
 * Gerçek foto API değil; derinlik, oda tipi ve cevhere göre üretilmiş galeri.
 */
export default function UndergroundView({ probe, depth = 0, levelLabel }) {
  if (!probe) {
    return (
      <section className="ug-panel ug-empty">
        <div className="panel-head">
          <h2>Yeraltı görünümü</h2>
          <p>Koordinat girin veya haritadan nokta seçin — galeri burada açılır.</p>
        </div>
        <div className="ug-placeholder">
          <span>Görüntü bekleniyor…</span>
        </div>
      </section>
    )
  }

  const absDepth = Math.abs(Number(depth) || 0)
  const depthNorm = Math.min(absDepth / 50, 1)
  const room = probe.room
  const kind = room?.kind || (probe.inRock ? 'rock' : 'gallery')
  const sector = probe.roomPosition?.sector || 'orta'
  const nearGold = probe.nearby.some((d) => d.type === 'gold')
  const nearSilver = probe.nearby.some((d) => d.type === 'silver')
  const nearCopper = probe.nearby.some((d) => d.type === 'copper')
  const closest = probe.nearby[0]

  const title =
    kind === 'rock'
      ? 'Kaya kütlesi'
      : kind === 'shaft'
        ? 'Kuyu bacası'
        : kind === 'chamber'
          ? room?.name || 'Salon'
          : room?.name || 'Galeri'

  const sceneClass = [
    'ug-scene',
    `ug-kind-${kind}`,
    nearGold ? 'ug-has-gold' : '',
    nearSilver ? 'ug-has-silver' : '',
    nearCopper ? 'ug-has-copper' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const fogOpacity = 0.15 + depthNorm * 0.45
  const lampOpacity = 0.85 - depthNorm * 0.35
  const lookSkew =
    sector.includes('doğu') ? 6 : sector.includes('batı') ? -6 : 0
  const lookPitch =
    sector.includes('kuzey') ? -3 : sector.includes('güney') ? 3 : 0

  return (
    <section className="ug-panel">
      <div className="panel-head">
        <h2>Yeraltı görünümü</h2>
        <p>
          Koordinata göre üretilen galeri. Derinlik ve oda tipi ışığı, damar
          parıltısını değiştirir.
        </p>
      </div>

      <div
        className={sceneClass}
        style={{
          '--ug-depth': String(depthNorm),
          '--ug-fog': String(fogOpacity),
          '--ug-lamp': String(lampOpacity),
          '--ug-skew': `${lookSkew}deg`,
          '--ug-pitch': `${lookPitch}deg`,
        }}
        role="img"
        aria-label={`${title}, derinlik ${depth} m`}
      >
        <div className="ug-sky-rock" aria-hidden="true" />
        <div className="ug-tunnel" aria-hidden="true">
          <div className="ug-wall ug-wall-l" />
          <div className="ug-wall ug-wall-r" />
          <div className="ug-floor" />
          <div className="ug-ceiling" />
          <div className="ug-mouth" />
        </div>

        {kind === 'chamber' && <div className="ug-chamber-flare" aria-hidden="true" />}
        {kind === 'shaft' && <div className="ug-shaft-well" aria-hidden="true" />}
        {kind === 'rock' && <div className="ug-rock-face" aria-hidden="true" />}

        <div className="ug-lamp" aria-hidden="true" />
        <div className="ug-dust" aria-hidden="true" />

        {nearGold && <div className="ug-vein ug-vein-gold" aria-hidden="true" />}
        {nearSilver && <div className="ug-vein ug-vein-silver" aria-hidden="true" />}
        {nearCopper && <div className="ug-vein ug-vein-copper" aria-hidden="true" />}

        <div className="ug-hud">
          <div className="ug-hud-title">{title}</div>
          <div className="ug-hud-meta">
            <span>
              X {formatCoord(probe.x)} · Y {formatCoord(probe.y)}
            </span>
            <span>{levelLabel}</span>
            {room && sector && <span>Oda {sector} taraf</span>}
          </div>
          {closest && (
            <div className="ug-hud-ore">
              <i style={{ background: mineralMeta[closest.type]?.color }} />
              {mineralMeta[closest.type]?.label} · {closest.distance.toFixed(1)}{' '}
              m
            </div>
          )}
          {kind === 'rock' && (
            <div className="ug-hud-warn">Galeri dışında — sağlam kaya</div>
          )}
        </div>

        <div className="ug-load-bar" key={`${probe.x}-${probe.y}-${depth}`} />
      </div>
    </section>
  )
}
