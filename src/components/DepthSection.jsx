import { useMemo } from 'react'
import { mineMeta, mineralMeta } from '../data/mine.js'

/**
 * Yeraltı kesiti: yatay = maden X (m), düşey = derinlik 0 … −50 m.
 * Ölçek metre cinsinden doğru; yüzey üstte.
 */
export default function DepthSection({
  levels,
  rooms,
  deposits,
  shafts,
  tombs = [],
  portals = [],
  levelId,
  x,
  depth,
  onSelectLevel,
  focusToken = 0,
}) {
  const { minX, maxX } = mineMeta.bounds
  const zMax = mineMeta.depthRange.max // 0
  const zMin = mineMeta.depthRange.min // -50
  const padL = 52
  const padR = 24
  const padT = 32
  const padB = 40
  /** Düşey ölçek: 1 m derinlik = 4 svg birimi (0…−50 m okunaklı kalsın). */
  const VSCALE = 4
  const plotW = maxX - minX
  const plotH = (zMax - zMin) * VSCALE
  const vbW = plotW + padL + padR
  const vbH = plotH + padT + padB

  // SVG: depth 0 at top → map z to svgY = padT + (zMax - z) * VSCALE
  function sx(mineX) {
    return padL + (mineX - minX)
  }
  function sy(z) {
    return padT + (zMax - z) * VSCALE
  }

  const bands = useMemo(
    () =>
      levels.map((lvl) => {
        const levelRooms = rooms.filter((r) => r.levelId === lvl.id)
        return levelRooms.map((room) => {
          const xs = room.points.map((p) => p[0])
          const x0 = Math.min(...xs)
          const x1 = Math.max(...xs)
          const thickness = (room.kind === 'chamber' ? 3.2 : 2) * VSCALE
          return {
            id: room.id,
            name: room.name,
            kind: room.kind,
            x0,
            x1,
            z: lvl.depth,
            thickness,
            active: lvl.id === levelId,
          }
        })
      }).flat(),
    [levels, rooms, levelId],
  )

  const sectionDeposits = useMemo(
    () =>
      deposits.map((d) => {
        const lvl = levels.find((l) => l.id === d.levelId)
        return {
          ...d,
          z: lvl?.depth ?? 0,
          color: mineralMeta[d.type]?.color || '#ccc',
          metersBelow: Math.abs(lvl?.depth ?? 0),
        }
      }),
    [deposits, levels],
  )

  const sectionTombs = useMemo(
    () =>
      tombs.map((t) => {
        const lvl = levels.find((l) => l.id === t.levelId)
        return { ...t, z: lvl?.depth ?? 0 }
      }),
    [tombs, levels],
  )

  const sectionPortals = useMemo(
    () =>
      portals.map((p) => {
        const lvl = levels.find((l) => l.id === p.levelId)
        return { ...p, z: lvl?.depth ?? 0 }
      }),
    [portals, levels],
  )

  const depthTicks = []
  for (let z = 0; z >= -50; z -= 5) depthTicks.push(z)

  const xTicks = []
  for (let xv = 0; xv <= maxX; xv += 40) xTicks.push(xv)

  const markerZ = Number.isFinite(depth) ? depth : 0

  return (
    <section className="depth-panel">
      <div className="panel-head">
        <h2>Yeraltı kesiti 0 … −50 m</h2>
        <p>
          Kat şeridine tıklayarak seviye seçin. Düşey ölçek gerçek metre.
        </p>
      </div>

      <div className="level-chip-row">
        {levels.map((lvl) => (
          <button
            key={lvl.id}
            type="button"
            className={
              lvl.id === levelId ? 'level-chip active' : 'level-chip'
            }
            onClick={() => onSelectLevel?.(lvl.id)}
          >
            {lvl.label}
          </button>
        ))}
      </div>

      <svg
        className="depth-svg"
        viewBox={`0 0 ${vbW} ${vbH}`}
        role="img"
        aria-label="0 ile 50 metre yeraltı kesiti"
      >
        <defs>
          <linearGradient id="rock-depth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a2218" />
            <stop offset="100%" stopColor="#120f0c" />
          </linearGradient>
          <pattern
            id="strata"
            width="16"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 7h16"
              stroke="rgba(80,70,55,0.45)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          fill="url(#rock-depth)"
        />
        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          fill="url(#strata)"
          opacity="0.7"
        />

        {/* surface line */}
        <line
          x1={padL}
          y1={sy(0)}
          x2={padL + plotW}
          y2={sy(0)}
          stroke="#c4a86a"
          strokeWidth="1.6"
        />
        <text x={padL + 4} y={sy(0) - 6} className="depth-label">
          Yüzey 0 m
        </text>

        {xTicks.map((xv) => (
          <g key={`xt-${xv}`}>
            <line
              x1={sx(xv)}
              y1={padT}
              x2={sx(xv)}
              y2={padT + plotH}
              stroke="rgba(243,235,224,0.06)"
            />
            <text
              x={sx(xv)}
              y={padT + plotH + 16}
              textAnchor="middle"
              className="depth-tick"
            >
              {xv}
            </text>
          </g>
        ))}

        {depthTicks.map((z) => (
          <g key={`zt-${z}`}>
            <line
              x1={padL}
              y1={sy(z)}
              x2={padL + plotW}
              y2={sy(z)}
              stroke="rgba(243,235,224,0.08)"
            />
            <text
              x={padL - 8}
              y={sy(z) + 3}
              textAnchor="end"
              className="depth-tick"
            >
              {z}
            </text>
          </g>
        ))}

        {shafts.map((shaft) => {
          const zs = shaft.levelIds
            .map((id) => levels.find((l) => l.id === id)?.depth)
            .filter((z) => Number.isFinite(z))
          if (!zs.length) return null
          const zTop = Math.max(...zs)
          const zBot = Math.min(...zs)
          return (
            <g key={shaft.id}>
              <rect
                x={sx(shaft.x) - 3}
                y={sy(zTop)}
                width="6"
                height={sy(zBot) - sy(zTop)}
                fill="rgba(140,160,170,0.55)"
                stroke="rgba(200,210,220,0.7)"
                strokeWidth="1"
              />
              <text
                x={sx(shaft.x) + 10}
                y={sy((zTop + zBot) / 2)}
                className="depth-label"
              >
                {shaft.name}
              </text>
            </g>
          )
        })}

        {levels.map((lvl) => (
          <rect
            key={`hit-${lvl.id}`}
            x={padL}
            y={sy(lvl.depth) - 8}
            width={plotW}
            height={16}
            fill={
              lvl.id === levelId
                ? 'rgba(240,180,41,0.08)'
                : 'transparent'
            }
            className="depth-hit"
            onClick={() => onSelectLevel?.(lvl.id)}
            style={{ cursor: 'pointer' }}
          />
        ))}

        {bands.map((b) => (
          <g
            key={b.id}
            onClick={() => {
              const lvl = levels.find((l) => l.depth === b.z)
              if (lvl) onSelectLevel?.(lvl.id)
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={sx(b.x0)}
              y={sy(b.z) - b.thickness / 2}
              width={Math.max(sx(b.x1) - sx(b.x0), 2)}
              height={b.thickness}
              fill={
                b.active
                  ? 'rgba(240,180,41,0.45)'
                  : b.kind === 'shaft'
                    ? 'rgba(120,140,150,0.4)'
                    : 'rgba(196,160,98,0.28)'
              }
              stroke={b.active ? '#f0b429' : 'rgba(232,196,120,0.5)'}
              strokeWidth={b.active ? 1.6 : 1}
            />
            {b.active && b.kind !== 'shaft' && (
              <text
                x={(sx(b.x0) + sx(b.x1)) / 2}
                y={sy(b.z) - b.thickness / 2 - 5}
                textAnchor="middle"
                className="depth-label"
              >
                {b.name}
              </text>
            )}
          </g>
        ))}

        {sectionDeposits.map((d, i) => (
          <g key={d.id}>
            <circle
              cx={sx(d.x)}
              cy={sy(d.z)}
              r="3.2"
              fill={d.color}
              stroke="#1a1612"
              strokeWidth="0.8"
            />
            <text
              x={sx(d.x) + 7}
              y={sy(d.z) + (i % 2 === 0 ? -5 : 12)}
              className="depth-label"
            >
              {mineralMeta[d.type]?.short} −{d.metersBelow} m
            </text>
          </g>
        ))}

        {sectionTombs.map((t) => (
          <g key={t.id} transform={`translate(${sx(t.x)} ${sy(t.z)})`}>
            <rect
              x="-4"
              y="-2.5"
              width="8"
              height="5"
              fill="rgba(140,150,165,0.85)"
              stroke="#c8d0d8"
              strokeWidth="0.8"
            />
            <text y="-6" textAnchor="middle" className="depth-label">
              lahit
            </text>
          </g>
        ))}

        {sectionPortals.map((p) => (
          <g key={p.id} transform={`translate(${sx(p.x)} ${sy(p.z)})`}>
            <rect
              x="-3"
              y="-5"
              width="6"
              height="10"
              fill={
                p.role === 'exit'
                  ? 'rgba(180,70,50,0.7)'
                  : 'rgba(196,168,106,0.7)'
              }
              stroke="#e8c478"
              strokeWidth="0.7"
            />
          </g>
        ))}

        {/* live / probe marker — geolink istasyonu */}
        <g
          className="depth-station"
          key={`st-${focusToken}`}
          transform={`translate(${sx(x)} ${sy(markerZ)})`}
        >
          <circle r="10" fill="rgba(240,180,41,0.15)" stroke="none" />
          <circle r="7" fill="none" stroke="#f0b429" strokeWidth="1.5" />
          <circle r="2.5" fill="#f3ebe0" />
          <text y="16" textAnchor="middle" className="depth-label">
            X {x.toFixed(0)} · yüzeyin {Math.abs(markerZ)} m altı
          </text>
        </g>

        <text
          x={padL + plotW / 2}
          y={vbH - 4}
          textAnchor="middle"
          className="depth-axis"
        >
          X doğu (m)
        </text>
        <text
          x={14}
          y={padT + plotH / 2}
          textAnchor="middle"
          className="depth-axis"
          transform={`rotate(-90 14 ${padT + plotH / 2})`}
        >
          Derinlik (m)
        </text>
      </svg>
    </section>
  )
}
