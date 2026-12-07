import { startTransition, useEffect, useMemo, useRef, useState } from 'react'
import Hero from './components/Hero.jsx'
import MineMap from './components/MineMap.jsx'
import CoordinatePanel from './components/CoordinatePanel.jsx'
import ProbeResult from './components/ProbeResult.jsx'
import { deposits, levels, mineMeta, mineralMeta, rooms } from './data/mine.js'
import { probeAt } from './lib/geometry.js'

export default function App() {
  const workspaceRef = useRef(null)
  const [levelId, setLevelId] = useState(levels[0].id)
  const [x, setX] = useState(260)
  const [y, setY] = useState(120)
  const [probe, setProbe] = useState(null)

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
    // initial demo probe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function scrollToMap() {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handlePick(px, py) {
    setX(Number(px.toFixed(1)))
    setY(Number(py.toFixed(1)))
    runProbe(px, py, levelId)
  }

  function handleLevelChange(next) {
    setLevelId(next)
    setProbe(null)
  }

  return (
    <div className="app">
      <Hero onEnter={scrollToMap} />

      <main id="harita" className="workspace" ref={workspaceRef}>
        <div className="workspace-intro">
          <p className="eyebrow">{mineMeta.name}</p>
          <h2>Kat planı ve kaynak paneli</h2>
          <p>
            Örnek saha verisiyle çalışır. Koordinat girin veya haritaya
            tıklayın; oda şekli ve yakındaki damarlar listelenir.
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
        </div>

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
          />

          <ProbeResult probe={probe} levelLabel={levelLabel} />
        </div>
      </main>

      <footer className="site-footer">
        <span className="brand">OYUK</span>
        <span>Örnek yeraltı sahası · birimler metre</span>
      </footer>
    </div>
  )
}
