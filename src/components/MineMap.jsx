import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { centroid, distance } from '../lib/geometry.js'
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
  portals = [],
  tombs = [],
  densityZones = [],
  probe,
  onPick,
  highlightedRoomId,
  trail = [],
  live = false,
  draftPoints = [],
  editMode = 'navigate',
  measureMode = false,
  onMeasureChange,
  focusToken = 0,
}) {
  const svgRef = useRef(null)
  const patternId = useId().replace(/:/g, '')
  const { minX, maxX, minY, maxY } = mineMeta.bounds
  const width = maxX - minX
  const height = maxY - minY
  const padX = 36
  const padY = 22
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)
  const [measureA, setMeasureA] = useState(null)
  const [measureB, setMeasureB] = useState(null)

  // Geolink: yeni konumda plan görünümünü istasyona ortala
  useEffect(() => {
    if (!probe || !focusToken) return
    const midX = (minX + maxX) / 2
    const midY = (minY + maxY) / 2
    setPanX(probe.x - midX)
    setPanY(probe.y - midY)
    setZoom((z) => Math.max(z, 1.35))
  }, [focusToken, probe, minX, maxX, minY, maxY])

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

  const baseVb = {
    x: minX - padX,
    y: minY - padY,
    w: width + padX * 2,
    h: height + padY * 2,
  }
  const cx = baseVb.x + baseVb.w / 2 + panX
  const cy = baseVb.y + baseVb.h / 2 + panY
  const vbW = baseVb.w / zoom
  const vbH = baseVb.h / zoom
  const viewBox = `${cx - vbW / 2} ${cy - vbH / 2} ${vbW} ${vbH}`

  const measureDist =
    measureA && measureB
      ? distance(measureA.x, measureA.y, measureB.x, measureB.y)
      : null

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

    if (measureMode) {
      if (!measureA || (measureA && measureB)) {
        setMeasureA(p)
        setMeasureB(null)
        onMeasureChange?.(null)
      } else {
        setMeasureB(p)
        const d = distance(measureA.x, measureA.y, p.x, p.y)
        onMeasureChange?.(d)
      }
      return
    }

    onPick(p.x, p.y)
  }

  return (
    <div className="map-shell">
      <div className="map-toolbar">
        <button
          type="button"
          className="btn-ghost map-tool-btn"
          onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
        >
          +
        </button>
        <button
          type="button"
          className="btn-ghost map-tool-btn"
          onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
        >
          −
        </button>
        <button
          type="button"
          className="btn-ghost map-tool-btn"
          onClick={() => {
            setZoom(1)
            setPanX(0)
            setPanY(0)
          }}
        >
          1:1
        </button>
        {probe && (
          <button
            type="button"
            className="btn-ghost map-tool-btn"
            onClick={() => {
              const midX = (minX + maxX) / 2
              const midY = (minY + maxY) / 2
              setPanX(probe.x - midX)
              setPanY(probe.y - midY)
              setZoom(1.5)
            }}
          >
            İstasyona
          </button>
        )}
        <span className="map-zoom-label">{Math.round(zoom * 100)}%</span>
        {measureDist != null && (
          <span className="map-measure-readout">
            Ölçüm: <strong>{measureDist.toFixed(1)} m</strong>
          </span>
        )}
      </div>

      <svg
        ref={svgRef}
        className="mine-map"
        viewBox={viewBox}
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
          <radialGradient id={`heat-${patternId}`}>
            <stop offset="0%" stopColor="rgba(240,180,41,0.35)" />
            <stop offset="100%" stopColor="rgba(240,180,41,0)" />
          </radialGradient>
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
              <text x={x} y={maxY + 12} className="map-tick" textAnchor="middle">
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
              <text x={minX - 10} y={y + 3} className="map-tick" textAnchor="end">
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

        {densityZones.map((z) => {
          const meta = mineralMeta[z.type]
          return (
            <g key={z.id} opacity="0.55">
              <circle
                cx={z.x}
                cy={z.y}
                r={z.radius}
                fill={meta?.color || '#6b5344'}
                fillOpacity={0.12 + z.intensity * 0.18}
                stroke={meta?.color || '#6b5344'}
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="4 3"
              />
              <text
                x={z.x}
                y={z.y - z.radius * 0.35}
                textAnchor="middle"
                className="deposit-label"
              >
                {z.side} yoğun
              </text>
            </g>
          )
        })}

        {portals.map((p) => (
          <g key={p.id} transform={`translate(${p.x} ${p.y})`}>
            <rect
              x="-5"
              y="-9"
              width="10"
              height="18"
              rx="1"
              fill={
                p.role === 'exit'
                  ? 'rgba(180,70,50,0.55)'
                  : 'rgba(196,168,106,0.55)'
              }
              stroke="#e8c478"
              strokeWidth="1.2"
            />
            <text y="-12" textAnchor="middle" className="deposit-label">
              {p.role === 'exit' ? 'çıkış' : 'kapı'}
            </text>
          </g>
        ))}

        {tombs.map((t) => (
          <g key={t.id} transform={`translate(${t.x} ${t.y})`} className="tomb-mark">
            <rect
              x="-12"
              y="-5"
              width="24"
              height="10"
              rx="1"
              fill="rgba(110,120,135,0.85)"
              stroke="#c5ced8"
              strokeWidth="1.5"
            />
            <polyline
              points="-12,-5 0,-12 12,-5"
              fill="rgba(160,170,182,0.9)"
              stroke="#d0d8e0"
              strokeWidth="1.2"
            />
            <text y="-16" textAnchor="middle" className="deposit-label">
              lahit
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
          const near = probe && probe.nearby.some((n) => n.id === dep.id)
          return (
            <g key={dep.id} transform={`translate(${dep.x} ${dep.y})`}>
              <circle r="22" fill={`url(#heat-${patternId})`} opacity="0.9" />
              <g
                className={near ? 'deposit deposit-hot' : 'deposit'}
                filter={near ? `url(#glow-${patternId})` : undefined}
              >
                <circle r={near ? 7 : 5.5} fill={meta.color} opacity="0.95" />
                <circle
                  r={near ? 11 : 9}
                  fill="none"
                  stroke={meta.color}
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <text y="-12" textAnchor="middle" className="deposit-label">
                  {meta.short}
                </text>
              </g>
            </g>
          )
        })}

        {measureA && (
          <circle cx={measureA.x} cy={measureA.y} r="4" fill="#7ec8ff" />
        )}
        {measureA && measureB && (
          <g>
            <line
              x1={measureA.x}
              y1={measureA.y}
              x2={measureB.x}
              y2={measureB.y}
              stroke="#7ec8ff"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
            <circle cx={measureB.x} cy={measureB.y} r="4" fill="#7ec8ff" />
            <text
              x={(measureA.x + measureB.x) / 2}
              y={(measureA.y + measureB.y) / 2 - 6}
              className="probe-coord"
              textAnchor="middle"
            >
              {measureDist.toFixed(1)} m
            </text>
          </g>
        )}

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
        {measureMode
          ? 'Ölçüm: iki nokta tıklayın — mesafe metre cinsinden.'
          : editMode === 'draw-room'
            ? 'Oda köşelerini tıklayın, sonra “Odayı kaydet”.'
            : editMode === 'place-deposit'
              ? 'Damar noktasını tıklayın.'
              : editMode === 'place-shaft'
                ? 'Kuyu konumunu tıklayın (tüm katlara bağlanır).'
                : 'Haritada tıklayın · zoom araç çubuğundan'}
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
