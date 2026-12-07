import { startTransition, useEffect, useMemo, useRef, useState } from 'react'
import Hero from './components/Hero.jsx'
import MineMap from './components/MineMap.jsx'
import CoordinatePanel from './components/CoordinatePanel.jsx'
import ProbeResult from './components/ProbeResult.jsx'
import LiveLocation from './components/LiveLocation.jsx'
import { deposits, levels, mineMeta, mineralMeta, rooms } from './data/mine.js'
import { probeAt } from './lib/geometry.js'

const TRAIL_MAX = 80

export default function App() {
  const workspaceRef = useRef(null)
  const [levelId, setLevelId] = useState(levels[0].id)
  const [x, setX] = useState(260)
  const [y, setY] = useState(120)
  const [probe, setProbe] = useState(null)
  const [tracking, setTracking] = useState(false)
  const [trail, setTrail] = useState([])

  const levelRooms = useMemo(
    () => rooms.filter((r) => r.levelId === levelId),
    [levelId],
  )
  const levelDeposits = useMemo(
    () => deposits.filter((d) => d.levelId === levelId),
    [levelId],
  )
  const levelLabel =
    levels.find((l) => l.id === levelId)?.label ?? levelId

  function runProbe(px = x, py = y, lid = levelId) {
    if (!Number.isFinite(px) || !Number.isFinite(py)) return
    const result = probeAt(px, py, lid, rooms, deposits)
    startTransition(() => setProbe(result))
  }

  useEffect(() => {
    runProbe(260, 120, levels[0].id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function scrollToMap() {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handlePick(px, py) {
    setX(Number(px.toFixed(1)))
    setY(Number(py.toFixed(1)))
    runProbe(px, py, levelId)
    if (tracking) {
      setTrail((prev) =>
        [...prev, { x: px, y: py }].slice(-TRAIL_MAX),
      )
    }
  }

  function handleLevelChange(next) {
    setLevelId(next)
    setProbe(null)
    setTrail([])
  }

  function handleLivePosition({ x: px, y: py }) {
    const nx = Number(px.toFixed(1))
    const ny = Number(py.toFixed(1))
    setX(nx)
    setY(ny)
    runProbe(px, py, levelId)
    setTrail((prev) => [...prev, { x: px, y: py }].slice(-TRAIL_MAX))
  }

  function handleTrackingChange(active) {
    setTracking(active)
    if (!active) return
    setTrail([{ x, y }])
  }

  return (
    <div className="app">
      <Hero onEnter={scrollToMap} />

      <main id="harita" className="workspace" ref={workspaceRef}>
        <div className="workspace-intro">
          <p className="eyebrow">{mineMeta.name}</p>
          <h2>Kat planı, Google Maps ve canlı yürüyüş</h2>
          <p>
            Google Maps’ten koordinat çekin veya GPS ile yürüyün; kat planında
            hangi odanın neresinde olduğunuz iz ve etiketle görünür.
          </p>
        </div>

        <div className="legend">
          {Object.entries(mineralMeta).map(([key, meta]) => (
            <span key={key} className="legend-item">
              <i style={{ background: meta.color }} />
              {meta.label}
            </span>
          ))}
          <span className="legend-item">
            <i className="legend-room" />
            Oda / galeri
          </span>
          <span className="legend-item">
            <i className="legend-live" />
            Canlı konum
          </span>
        </div>

        <LiveLocation
          mineX={x}
          mineY={y}
          tracking={tracking}
          onTrackingChange={handleTrackingChange}
          onPosition={handleLivePosition}
          trailLength={trail.length}
        />

        <div className="workspace-grid">
          <CoordinatePanel
            x={x}
            y={y}
            levelId={levelId}
            levels={levels}
            onXChange={setX}
            onYChange={setY}
            onLevelChange={handleLevelChange}
            onProbe={() => runProbe()}
          />

          <MineMap
            rooms={levelRooms}
            deposits={levelDeposits}
            probe={probe}
            onPick={handlePick}
            highlightedRoomId={probe?.room?.id}
            trail={trail}
            live={tracking}
          />

          <ProbeResult
            probe={probe}
            levelLabel={levelLabel}
            live={tracking}
          />
        </div>
      </main>

      <footer className="site-footer">
        <span className="brand">OYUK</span>
        <span>Google Maps + yerel grid · metre</span>
      </footer>
    </div>
  )
}
