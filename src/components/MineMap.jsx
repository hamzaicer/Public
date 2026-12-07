import { useId, useMemo, useRef } from 'react'
import { centroid } from '../lib/geometry.js'
import { mineralMeta, mineMeta } from '../data/mine.js'

const KIND_FILL = {
  gallery: 'rgba(196, 160, 98, 0.18)',
  chamber: 'rgba(232, 196, 120, 0.28)',
  shaft: 'rgba(120, 140, 150, 0.35)',
}

export default function MineMap({
  rooms,
  deposits,
  shafts = [],
  probe,
  onPick,
  highlightedRoomId,
  trail = [],
  live = false,
  draftPoints = [],
  editMode = 'navigate',
}) {
  const svgRef = useRef(null)
  const patternId = useId().replace(/:/g, '')
  const { minX, maxX, minY, maxY } = mineMeta.bounds
  const width = maxX - minX
  const height = maxY - minY
  const padX = 36
  const padY = 22

  const roomLabels = useMemo(
    () =>
      rooms.map((room) => ({
        id: room.id,
        name: room.name,
        ...centroid(room.points),
      })),
    [rooms],
  )

  const trailPath = useMemo(() => {
    if (!trail.length) return ''
    return trail
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`)
      .join(' ')
  }, [trail])

  function clientToMine(event) {
    const svg = svgRef.current
    if (!svg) return null
    const pt = svg.createSVGPoint()
    pt.x = event.clientX
    pt.y = event.clientY
    const ctm = svg.getScreenCTM()
    if (!ctm) return null
    const local = pt.matrixTransform(ctm.inverse())
    return { x: local.x, y: local.y }
  }

  function handleClick(event) {
    const p = clientToMine(event)
    if (!p) return
    if (p.x < minX || p.x > maxX || p.y < minY || p.y > maxY) return
    onPick(p.x, p.y)
  }

  return (
    <div className="map-shell">
      <svg
        ref={svgRef}
        className="mine-map"
        viewBox={`${minX - padX} ${minY - padY} ${width + padX * 2} ${height + padY * 2}`}
        role="img"
        aria-label="Maden kat planı"
        onClick={handleClick}
      >
        <defs>
          <pattern
            id={`rock-${patternId}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <rect width="28" height="28" fill="#1c1814" />
            <path
              d="M0 14h28M14 0v28"
              stroke="#2a241c"
              strokeWidth="1"
              opacity="0.7"
            />
            <circle cx="7" cy="9" r="1.2" fill="#332b22" />
            <circle cx="20" cy="19" r="1" fill="#3a3126" />
          </pattern>
          <filter id={`glow-${patternId}`}>
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect
          x={minX}
          y={minY}
          width={width}
          height={height}
          fill={`url(#rock-${patternId})`}
          rx="4"
        />

        {Array.from({ length: Math.floor(width / 40) + 1 }, (_, i) => {
          const x = minX + i * 40
          return (
            <g key={`vx-${x}`}>
              <line
                x1={x}
                y1={minY}
                x2={x}
                y2={maxY}
                stroke="rgba(243,235,224,0.06)"
                strokeWidth="0.8"
              />
              <text
                x={x}
                y={maxY + 12}
                className="map-tick"
                textAnchor="middle"
              >
                {x}
              </text>
            </g>
          )
        })}
        {Array.from({ length: Math.floor(height / 40) + 1 }, (_, i) => {
          const y = minY + i * 40
          return (
            <g key={`hy-${y}`}>
              <line
                x1={minX}
                y1={y}
                x2={maxX}
                y2={y}
                stroke="rgba(243,235,224,0.05)"
                strokeWidth="0.8"
              />
              <text
                x={minX - 10}
                y={y + 3}
                className="map-tick"
                textAnchor="end"
              >
                {y}
              </text>
            </g>
          )
        })}

        {rooms.map((room) => {
          const d = room.points
            .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`)
            .join(' ')
            .concat(' Z')
          const active = highlightedRoomId === room.id
          return (
            <path
              key={room.id}
              d={d}
              fill={KIND_FILL[room.kind] || KIND_FILL.gallery}
              stroke={active ? '#f0b429' : 'rgba(232, 196, 120, 0.55)'}
              strokeWidth={active ? 2.4 : 1.4}
              className={active ? 'room-path room-path-active' : 'room-path'}
            />
          )
        })}

        {roomLabels.map((label) => (
          <text
            key={`lbl-${label.id}`}
            x={label.x}
            y={label.y}
            className="room-label"
            textAnchor="middle"
          >
            {label.name}
          </text>
        ))}

        {shafts.map((shaft) => (
          <g key={shaft.id} transform={`translate(${shaft.x} ${shaft.y})`}>
            <rect
              x="-8"
              y="-8"
              width="16"
              height="16"
              rx="2"
              fill="rgba(120,140,150,0.45)"
              stroke="rgba(200,210,220,0.8)"
              strokeWidth="1.4"
            />
            <text y="-12" textAnchor="middle" className="deposit-label">
              kuyu
            </text>
          </g>
        ))}

        {trailPath && (
          <path
            d={trailPath}
            fill="none"
            stroke="rgba(240, 180, 41, 0.55)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="walk-trail"
          />
        )}

        {draftPoints.length > 0 && (
          <g className="draft-room">
            <polyline
              points={draftPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#f0b429"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            {draftPoints.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="3" fill="#f0b429" />
            ))}
          </g>
        )}

        {deposits.map((dep) => {
          const meta = mineralMeta[dep.type]
          const near =
            probe &&
            probe.nearby.some((n) => n.id === dep.id)
          return (
            <g
              key={dep.id}
              transform={`translate(${dep.x} ${dep.y})`}
              filter={near ? `url(#glow-${patternId})` : undefined}
            >
              <g className={near ? 'deposit deposit-hot' : 'deposit'}>
                <circle r={near ? 7 : 5.5} fill={meta.color} opacity="0.95" />
                <circle
                  r={near ? 11 : 9}
                  fill="none"
                  stroke={meta.color}
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <text y={-12} textAnchor="middle" className="deposit-label">
                  {meta.short}
                </text>
              </g>
            </g>
          )
        })}

        {probe && (
          <g
            className={live ? 'probe-marker probe-live' : 'probe-marker'}
            transform={`translate(${probe.x} ${probe.y})`}
          >
            {live && <circle r="18" className="live-halo" />}
            <circle r="14" className="probe-ring" />
            <Crosshair />
            <text y="26" textAnchor="middle" className="probe-coord">
              {probe.x.toFixed(0)}, {probe.y.toFixed(0)}
            </text>
            {probe.roomPosition && (
              <text y="38" textAnchor="middle" className="probe-room-tag">
                {probe.roomPosition.sector}
              </text>
            )}
          </g>
        )}
      </svg>
      <p className="map-hint">
        {editMode === 'draw-room'
          ? 'Oda köşelerini tıklayın, sonra “Odayı kaydet”.'
          : editMode === 'place-deposit'
            ? 'Damar noktasını tıklayın.'
            : editMode === 'place-shaft'
              ? 'Kuyu konumunu tıklayın (tüm katlara bağlanır).'
              : 'Haritada tıklayın veya canlı konumla yürüyün — iz ve oda tarafı güncellenir'}
      </p>
    </div>
  )
}

function Crosshair() {
  return (
    <g stroke="#f3ebe0" strokeWidth="1.6">
      <line x1="-9" y1="0" x2="-3" y2="0" />
      <line x1="3" y1="0" x2="9" y2="0" />
      <line x1="0" y1="-9" x2="0" y2="-3" />
      <line x1="0" y1="3" x2="0" y2="9" />
      <circle r="2.2" fill="#f0b429" stroke="none" />
    </g>
  )
}
