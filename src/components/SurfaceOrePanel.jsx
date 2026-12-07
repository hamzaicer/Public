import { levels, mineralMeta } from '../data/mine.js'

/** Toprak üstünden bakınca: değerli madenler kaç metrede. */
export default function SurfaceOrePanel({ deposits, tombs }) {
  const rows = deposits
    .map((d) => {
      const lvl = levels.find((l) => l.id === d.levelId)
      const depth = lvl?.depth ?? 0
      return {
        ...d,
        depth,
        metersBelow: Math.abs(depth),
        levelLabel: lvl?.label || d.levelId,
      }
    })
    .sort((a, b) => a.metersBelow - b.metersBelow)

  const tombRows = tombs
    .map((t) => {
      const lvl = levels.find((l) => l.id === t.levelId)
      return {
        ...t,
        metersBelow: Math.abs(lvl?.depth ?? 0),
        levelLabel: lvl?.label || t.levelId,
      }
    })
    .sort((a, b) => a.metersBelow - b.metersBelow)

  return (
    <section className="surface-ore-panel">
      <div className="panel-head">
        <h2>Yüzeyden derinlik</h2>
        <p>Toprak üstünden: değerli madenler ve mezarlar kaç metrede.</p>
      </div>

      <div className="depth-ruler" aria-hidden="true">
        <div className="depth-ruler-track">
          {levels.map((lvl) => (
            <span
              key={lvl.id}
              className="depth-ruler-mark"
              style={{ top: `${(Math.abs(lvl.depth) / 50) * 100}%` }}
            >
              {lvl.depth === 0 ? '0' : `−${Math.abs(lvl.depth)}`} m
            </span>
          ))}
          {rows.map((d) => (
            <i
              key={d.id}
              className="depth-ruler-dot"
              title={`${mineralMeta[d.type]?.label} ${d.metersBelow} m`}
              style={{
                top: `${(d.metersBelow / 50) * 100}%`,
                background: mineralMeta[d.type]?.color || '#ccc',
              }}
            />
          ))}
          {tombRows.map((t) => (
            <i
              key={t.id}
              className="depth-ruler-dot depth-ruler-tomb"
              title={`${t.name} ${t.metersBelow} m`}
              style={{ top: `${(t.metersBelow / 50) * 100}%` }}
            />
          ))}
        </div>
      </div>

      <ul className="surface-ore-list">
        {rows.map((d) => {
          const meta = mineralMeta[d.type]
          return (
            <li key={d.id}>
              <span className="swatch" style={{ background: meta?.color }} />
              <div>
                <strong>
                  {meta?.label} — {d.label}
                </strong>
                <span>
                  Yüzeyin {d.metersBelow} m altında · {d.levelLabel} · X {d.x}, Y{' '}
                  {d.y}
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      {tombRows.length > 0 && (
        <div className="result-block">
          <h3>Lahit / mezarlar</h3>
          <ul className="surface-ore-list">
            {tombRows.map((t) => (
              <li key={t.id}>
                <span className="swatch tomb-swatch" />
                <div>
                  <strong>{t.name}</strong>
                  <span>
                    −{t.metersBelow} m · {t.levelLabel} · X {t.x}, Y {t.y}
                  </span>
                  <span className="muted">{t.note}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
