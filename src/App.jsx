import { startTransition, useEffect, useMemo, useRef, useState } from 'react'
import Hero from './components/Hero.jsx'
import MineMap from './components/MineMap.jsx'
import CoordinatePanel from './components/CoordinatePanel.jsx'
import ProbeResult from './components/ProbeResult.jsx'
import LiveLocation from './components/LiveLocation.jsx'
import SiteSettings from './components/SiteSettings.jsx'
import MineEditor from './components/MineEditor.jsx'
import DepthSection from './components/DepthSection.jsx'
import UndergroundView from './components/UndergroundView.jsx'
import AlertBanner from './components/AlertBanner.jsx'
import { levels, mineMeta, mineralMeta } from './data/mine.js'
import { geoAnchor as defaultAnchor } from './data/geo.js'
import { probeAt } from './lib/geometry.js'
import {
  defaultState,
  loadMineState,
  saveMineState,
  uid,
} from './lib/store.js'

const TRAIL_MAX = 80
const ALERT_TTL = 3200

export default function App() {
  const workspaceRef = useRef(null)
  const prevRoomId = useRef(null)
  const [levelId, setLevelId] = useState(levels[1].id) // −10 m
  const [x, setX] = useState(150)
  const [y, setY] = useState(130)
  const [probe, setProbe] = useState(null)
  const [tracking, setTracking] = useState(false)
  const [trail, setTrail] = useState([])
  const [mine, setMine] = useState(() =>
    typeof window !== 'undefined' ? loadMineState() : defaultState(),
  )
  const [editMode, setEditMode] = useState('navigate')
  const [draftPoints, setDraftPoints] = useState([])
  const [depositType, setDepositType] = useState('gold')
  const [alerts, setAlerts] = useState([])

  const { rooms, deposits, shafts, geoAnchor, targetRoomId } = mine

  const levelRooms = useMemo(
    () => rooms.filter((r) => r.levelId === levelId),
    [rooms, levelId],
  )
  const levelDeposits = useMemo(
    () => deposits.filter((d) => d.levelId === levelId),
    [deposits, levelId],
  )
  const level = levels.find((l) => l.id === levelId)
  const levelLabel = level?.label ?? levelId
  const depth = level?.depth ?? 0

  useEffect(() => {
    saveMineState(mine)
  }, [mine])

  function patchMine(partial) {
    setMine((prev) => ({ ...prev, ...partial }))
  }

  function pushAlert(kind, text) {
    const id = uid('a')
    setAlerts([{ id, kind, text }])
    setTimeout(() => {
      setAlerts((prev) => prev.filter((a) => a.id !== id))
    }, ALERT_TTL)
  }

  function checkRoomAlert(result) {
    if (!targetRoomId) {
      prevRoomId.current = result.room?.id ?? null
      return
    }
    const nowId = result.room?.id ?? null
    const prev = prevRoomId.current
    const target = rooms.find((r) => r.id === targetRoomId)
    if (nowId === targetRoomId && prev !== targetRoomId) {
      pushAlert('enter', `Hedef odaya girdiniz: ${target?.name || 'oda'}`)
    } else if (prev === targetRoomId && nowId !== targetRoomId) {
      pushAlert('leave', `Hedef odadan çıktınız: ${target?.name || 'oda'}`)
    }
    prevRoomId.current = nowId
  }

  function runProbe(px = x, py = y, lid = levelId) {
    if (!Number.isFinite(px) || !Number.isFinite(py)) return
    const result = probeAt(px, py, lid, rooms, deposits)
    checkRoomAlert(result)
    startTransition(() => setProbe(result))
  }

  useEffect(() => {
    runProbe(150, 130, levels[1].id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Re-probe when rooms/deposits change for current point
  useEffect(() => {
    runProbe(x, y, levelId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rooms, deposits, levelId])

  function scrollToMap() {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handleMapClick(px, py) {
    if (editMode === 'draw-room') {
      setDraftPoints((prev) => [...prev, { x: px, y: py }])
      return
    }
    if (editMode === 'place-deposit') {
      const metaLabel =
        mineralMeta[depositType]?.label || depositType
      patchMine({
        deposits: [
          ...deposits,
          {
            id: uid('d'),
            levelId,
            type: depositType,
            label: `${metaLabel} nokta`,
            x: Number(px.toFixed(1)),
            y: Number(py.toFixed(1)),
            grade: 1,
            unit: depositType === 'copper' ? '%' : 'g/t',
            note: 'Elle eklendi',
          },
        ],
      })
      setEditMode('navigate')
      return
    }
    if (editMode === 'place-shaft') {
      patchMine({
        shafts: [
          ...shafts,
          {
            id: uid('s'),
            name: 'Yeni kuyu',
            x: Number(px.toFixed(1)),
            y: Number(py.toFixed(1)),
            levelIds: levels.map((l) => l.id),
          },
        ],
      })
      setEditMode('navigate')
      return
    }

    setX(Number(px.toFixed(1)))
    setY(Number(py.toFixed(1)))
    runProbe(px, py, levelId)
    if (tracking) {
      setTrail((prev) => [...prev, { x: px, y: py }].slice(-TRAIL_MAX))
    }
  }

  function handleLevelChange(next) {
    setLevelId(next)
    setProbe(null)
    setTrail([])
    setDraftPoints([])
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
    if (!active) {
      setTrail([])
      return
    }
    setTrail([{ x, y }])
  }

  return (
    <div className="app">
      <Hero onEnter={scrollToMap} />
      <AlertBanner alerts={alerts} />

      <main id="harita" className="workspace" ref={workspaceRef}>
        <div className="workspace-intro">
          <p className="eyebrow">{mineMeta.name}</p>
          <h2>0…−50 m yeraltı haritası ve saha araçları</h2>
          <p>
            Saha referansı, oda/damar düzenleme, kuyu bağlantıları, hedef oda
            alarmı ve doğru ölçekli kesit görünümü.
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

        <div className="tools-grid">
          <SiteSettings
            geoAnchor={geoAnchor}
            onChange={(next) => patchMine({ geoAnchor: next })}
            onReset={() => patchMine({ geoAnchor: { ...defaultAnchor } })}
          />
          <MineEditor
            mode={editMode}
            onModeChange={(m) => {
              setEditMode(m)
              setDraftPoints([])
            }}
            draftPoints={draftPoints}
            onFinishRoom={(room) => {
              patchMine({ rooms: [...rooms, room] })
              setDraftPoints([])
              setEditMode('navigate')
            }}
            onCancelDraft={() => {
              setDraftPoints([])
              setEditMode('navigate')
            }}
            depositType={depositType}
            onDepositTypeChange={setDepositType}
            rooms={rooms}
            deposits={deposits}
            shafts={shafts}
            levelId={levelId}
            levels={levels}
            onDeleteRoom={(id) =>
              patchMine({
                rooms: rooms.filter((r) => r.id !== id),
                targetRoomId: targetRoomId === id ? null : targetRoomId,
              })
            }
            onDeleteDeposit={(id) =>
              patchMine({ deposits: deposits.filter((d) => d.id !== id) })
            }
            onDeleteShaft={(id) =>
              patchMine({ shafts: shafts.filter((s) => s.id !== id) })
            }
            targetRoomId={targetRoomId}
            onTargetRoomChange={(id) => patchMine({ targetRoomId: id })}
          />
        </div>

        <LiveLocation
          mineX={x}
          mineY={y}
          geoAnchor={geoAnchor}
          tracking={tracking}
          onTrackingChange={handleTrackingChange}
          onPosition={handleLivePosition}
          trailLength={trail.length}
        />

        <DepthSection
          levels={levels}
          rooms={rooms}
          deposits={deposits}
          shafts={shafts}
          levelId={levelId}
          x={x}
          depth={depth}
        />

        <UndergroundView
          probe={probe}
          depth={depth}
          levelLabel={levelLabel}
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
            shafts={shafts}
            probe={probe}
            onPick={handleMapClick}
            highlightedRoomId={probe?.room?.id}
            trail={trail}
            live={tracking}
            draftPoints={draftPoints}
            editMode={editMode}
          />

          <ProbeResult
            probe={probe}
            levelLabel={levelLabel}
            live={tracking}
            depth={depth}
            geoAnchor={geoAnchor}
          />
        </div>
      </main>

      <footer className="site-footer">
        <span className="brand">OYUK</span>
        <span>0…−50 m kesit · Google Maps · yerel grid</span>
      </footer>
    </div>
  )
}
