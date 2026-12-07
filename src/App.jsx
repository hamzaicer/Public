import {
  lazy,
  startTransition,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import Hero from './components/Hero.jsx'
import MineMap from './components/MineMap.jsx'
import CoordinatePanel from './components/CoordinatePanel.jsx'
import ProbeResult from './components/ProbeResult.jsx'
import LiveLocation from './components/LiveLocation.jsx'
import SiteSettings from './components/SiteSettings.jsx'
import MineEditor from './components/MineEditor.jsx'
import DepthSection from './components/DepthSection.jsx'
import SurfaceOrePanel from './components/SurfaceOrePanel.jsx'
import GeolinkBar from './components/GeolinkBar.jsx'
import AlertBanner from './components/AlertBanner.jsx'

const UndergroundView = lazy(() => import('./components/UndergroundView.jsx'))
import {
  densityZones,
  levels,
  mineMeta,
  mineralMeta,
  portals,
  tombs,
} from './data/mine.js'
import { geoAnchor as defaultAnchor } from './data/geo.js'
import { probeAt } from './lib/geometry.js'
import {
  defaultState,
  exportMineJson,
  importMineJson,
  loadMineState,
  saveMineState,
  uid,
} from './lib/store.js'

const TRAIL_MAX = 80
const ALERT_TTL = 3200

const TABS = [
  { id: 'plan', label: 'Plan' },
  { id: 'yeralti', label: 'Yeraltı' },
  { id: 'kesit', label: 'Kesit' },
  { id: 'konum', label: 'Konum' },
  { id: 'araclar', label: 'Araçlar' },
]

export default function App() {
  const workspaceRef = useRef(null)
  const prevRoomId = useRef(null)
  const prevNearTomb = useRef(false)
  const trackingRef = useRef(false)
  const [entered, setEntered] = useState(false)
  const [tab, setTab] = useState('plan')
  const [levelId, setLevelId] = useState(levels[1].id)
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
  const [history, setHistory] = useState([])
  const [measureMode, setMeasureMode] = useState(false)
  const [measureMeters, setMeasureMeters] = useState(null)
  const [walkMode, setWalkMode] = useState(false)
  const [syncGen, setSyncGen] = useState(0)
  const [focusToken, setFocusToken] = useState(0)

  const { rooms, deposits, shafts, geoAnchor, targetRoomId } = mine

  const levelRooms = useMemo(
    () => rooms.filter((r) => r.levelId === levelId),
    [rooms, levelId],
  )
  const levelDeposits = useMemo(
    () => deposits.filter((d) => d.levelId === levelId),
    [deposits, levelId],
  )
  const levelPortals = useMemo(
    () => portals.filter((p) => p.levelId === levelId),
    [levelId],
  )
  const levelTombs = useMemo(
    () => tombs.filter((t) => t.levelId === levelId),
    [levelId],
  )
  const levelDensity = useMemo(
    () => densityZones.filter((z) => z.levelId === levelId),
    [levelId],
  )
  const level = levels.find((l) => l.id === levelId)
  const levelLabel = level?.label ?? levelId
  const depth = level?.depth ?? 0

  useEffect(() => {
    saveMineState(mine)
  }, [mine])

  useEffect(() => {
    trackingRef.current = tracking
  }, [tracking])

  function patchMine(partial) {
    setMine((prev) => {
      setHistory((h) => [...h.slice(-24), prev])
      return { ...prev, ...partial }
    })
  }

  function undoMine() {
    setHistory((h) => {
      if (!h.length) return h
      const prev = h[h.length - 1]
      setMine(prev)
      return h.slice(0, -1)
    })
  }

  function handleExport() {
    const blob = new Blob([exportMineJson(mine)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'oyuk-saha.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImportFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const next = importMineJson(String(reader.result || ''))
        setHistory((h) => [...h.slice(-24), mine])
        setMine(next)
      } catch (err) {
        pushAlert('leave', err.message || 'İçe aktarma başarısız')
      }
      event.target.value = ''
    }
    reader.readAsText(file)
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

  function runProbe(px = x, py = y, lid = levelId, { urgent = false } = {}) {
    if (!Number.isFinite(px) || !Number.isFinite(py)) return
    const result = probeAt(px, py, lid, rooms, deposits, {
      portals,
      tombs,
      densityZones,
    })
    checkRoomAlert(result)
    const nearTomb = (result.nearbyTombs?.[0]?.distance ?? 999) < 25
    if (nearTomb && !prevNearTomb.current) {
      const t = result.nearbyTombs[0]
      pushAlert('enter', `Mezar yakında: ${t.name}`)
    }
    prevNearTomb.current = nearTomb
    // Canlı izlemede geçiş gecikmesi olmasın — tüm paneller aynı anda
    if (urgent) setProbe(result)
    else startTransition(() => setProbe(result))
  }

  useEffect(() => {
    runProbe(150, 130, levels[1].id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    runProbe(x, y, levelId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rooms, deposits, levelId])

  function enterWorkspace() {
    setEntered(true)
    requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  /** Elle girilen / seçilen konum — canlı takibi keser; tüm görünümleri geolink eder. */
  function lockToPosition(px, py, lid = levelId, { focusMap = true } = {}) {
    if (!Number.isFinite(px) || !Number.isFinite(py)) return
    const nextX = Number(px.toFixed(1))
    const nextY = Number(py.toFixed(1))
    trackingRef.current = false
    setTracking(false)
    setTrail([])
    if (lid !== levelId) {
      setLevelId(lid)
      setDraftPoints([])
    }
    setX(nextX)
    setY(nextY)
    runProbe(nextX, nextY, lid)
    setSyncGen((n) => n + 1)
    if (focusMap) setFocusToken((n) => n + 1)
  }

  function handleMapClick(px, py) {
    if (editMode === 'draw-room') {
      setDraftPoints((prev) => [...prev, { x: px, y: py }])
      return
    }
    if (editMode === 'place-deposit') {
      const metaLabel = mineralMeta[depositType]?.label || depositType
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

    lockToPosition(px, py, levelId, { focusMap: false })
  }

  function handleLevelChange(next) {
    setLevelId(next)
    setTrail([])
    setDraftPoints([])
    setSyncGen((n) => n + 1)
  }

  function handleLivePosition({ x: px, y: py, source, levelId: lid }) {
    // GPS / demo yalnızca takip açıkken konum değiştirir
    if (source === 'gps' || source === 'demo') {
      if (!trackingRef.current) return
      const nextX = Number(px.toFixed(1))
      const nextY = Number(py.toFixed(1))
      const nextLid = lid || levelId
      setX(nextX)
      setY(nextY)
      if (lid && lid !== levelId) setLevelId(lid)
      runProbe(nextX, nextY, nextLid, { urgent: true })
      setTrail((prev) => [...prev, { x: nextX, y: nextY }].slice(-TRAIL_MAX))
      return
    }
    // Haritadan manuel çekim → kilitle
    lockToPosition(px, py, levelId)
  }

  function handleTrackingChange(active) {
    setTracking(active)
    if (!active) {
      setTrail([])
      return
    }
    setTrail([{ x, y }])
  }

  const statusLine = probe?.room
    ? `${probe.room.name} · ${probe.roomPosition?.sector || 'iç'}`
    : probe?.inRock
      ? 'Kaya / galeri dışı'
      : '—'

  return (
    <div className={entered ? 'app app-work' : 'app'}>
      <Hero onEnter={enterWorkspace} compact={entered} />
      <AlertBanner alerts={alerts} />

      <main id="harita" className="workspace workbench" ref={workspaceRef}>
        <div className="workbench-top">
          <div>
            <p className="eyebrow">{mineMeta.name}</p>
            <h2 className="workbench-title">Çalışma alanı</h2>
          </div>
          <div className="legend legend-compact">
            {Object.entries(mineralMeta).map(([key, meta]) => (
              <span key={key} className="legend-item">
                <i style={{ background: meta.color }} />
                {meta.short}
              </span>
            ))}
          </div>
        </div>

        <div className="status-strip" aria-live="polite">
          <span>
            <strong>Konum</strong> X {Number.isFinite(x) ? x.toFixed(1) : '—'} ·
            Y {Number.isFinite(y) ? y.toFixed(1) : '—'}
          </span>
          <span>
            <strong>Kat</strong> {levelLabel}
          </span>
          <span>
            <strong>Durum</strong> {statusLine}
          </span>
          {measureMeters != null && (
            <span>
              <strong>Ölçüm</strong> {measureMeters.toFixed(1)} m
            </span>
          )}
          {tracking && <span className="status-live">Canlı takip</span>}
          {walkMode && <span className="status-live">3D yürüme</span>}
        </div>

        <nav className="view-tabs" aria-label="Görünümler">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={tab === t.id ? 'view-tab active' : 'view-tab'}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <GeolinkBar
          x={x}
          y={y}
          depth={depth}
          levelLabel={levelLabel}
          roomName={probe?.room?.name}
          geoAnchor={geoAnchor}
          syncGen={syncGen}
          activeTab={tab}
          onJump={setTab}
        />

        <div className="workbench-grid">
          <aside className="workbench-side">
            <CoordinatePanel
              x={x}
              y={y}
              levelId={levelId}
              levels={levels}
              onCommit={(px, py, lid) => lockToPosition(px, py, lid)}
              onHaltTracking={() => {
                trackingRef.current = false
                setTracking(false)
                setTrail([])
              }}
              live={tracking}
              compact
            />
            <ProbeResult
              probe={probe}
              levelLabel={levelLabel}
              live={tracking}
              depth={depth}
              geoAnchor={geoAnchor}
              compact
            />
          </aside>

          <section className="workbench-main" aria-live="polite">
            {/* Geolink: görünümler unmount olmaz — konum her yerde aynı istasyon */}
            <div
              className={tab === 'plan' ? 'view-pane' : 'view-pane view-pane-hidden'}
              aria-hidden={tab !== 'plan'}
            >
              <div className="pane-actions">
                <button
                  type="button"
                  className={
                    measureMode ? 'btn-primary mode-btn' : 'btn-ghost mode-btn'
                  }
                  onClick={() => {
                    setMeasureMode((v) => !v)
                    setMeasureMeters(null)
                    setEditMode('navigate')
                  }}
                >
                  Mesafe ölç
                </button>
              </div>
              <MineMap
                rooms={levelRooms}
                deposits={levelDeposits}
                shafts={shafts}
                portals={levelPortals}
                tombs={levelTombs}
                densityZones={levelDensity}
                probe={probe}
                onPick={handleMapClick}
                highlightedRoomId={probe?.room?.id}
                trail={trail}
                live={tracking}
                draftPoints={draftPoints}
                editMode={measureMode ? 'navigate' : editMode}
                measureMode={measureMode}
                onMeasureChange={setMeasureMeters}
                focusToken={focusToken}
              />
            </div>

            <div
              className={
                tab === 'yeralti' ? 'view-pane' : 'view-pane view-pane-hidden'
              }
              aria-hidden={tab !== 'yeralti'}
            >
              <div className="pane-actions">
                <button
                  type="button"
                  className={
                    walkMode ? 'btn-primary mode-btn' : 'btn-ghost mode-btn'
                  }
                  onClick={() => setWalkMode((v) => !v)}
                >
                  {walkMode ? 'Yürümeyi kapat' : '3D yürü'}
                </button>
              </div>
              <Suspense
                fallback={
                  <div className="ug-placeholder">3D galeri yükleniyor…</div>
                }
              >
                <UndergroundView
                  probe={probe}
                  depth={depth}
                  levelLabel={levelLabel}
                  walkMode={walkMode}
                  trail={trail}
                  syncGen={syncGen}
                  active={tab === 'yeralti'}
                />
              </Suspense>
            </div>

            <div
              className={
                tab === 'kesit' ? 'view-pane' : 'view-pane view-pane-hidden'
              }
              aria-hidden={tab !== 'kesit'}
            >
              <DepthSection
                levels={levels}
                rooms={rooms}
                deposits={deposits}
                shafts={shafts}
                tombs={tombs}
                portals={portals}
                levelId={levelId}
                x={x}
                depth={depth}
                onSelectLevel={handleLevelChange}
                focusToken={syncGen}
              />
              <SurfaceOrePanel deposits={deposits} tombs={tombs} />
            </div>

            <div
              className={
                tab === 'konum' ? 'view-pane' : 'view-pane view-pane-hidden'
              }
              aria-hidden={tab !== 'konum'}
            >
              <LiveLocation
                mineX={x}
                mineY={y}
                levelId={levelId}
                rooms={rooms}
                geoAnchor={geoAnchor}
                tracking={tracking}
                onTrackingChange={handleTrackingChange}
                onPosition={handleLivePosition}
                trailLength={trail.length}
                onJumpPreset={(p) => {
                  const lid = p.levelId || levelId
                  lockToPosition(p.x, p.y, lid)
                  setTab('plan')
                }}
              />
            </div>

            <div
              className={
                tab === 'araclar' ? 'view-pane' : 'view-pane view-pane-hidden'
              }
              aria-hidden={tab !== 'araclar'}
            >
              <div className="tools-grid tools-in-tab">
                <SiteSettings
                  geoAnchor={geoAnchor}
                  onChange={(next) => patchMine({ geoAnchor: next })}
                  onReset={() =>
                    patchMine({ geoAnchor: { ...defaultAnchor } })
                  }
                />
                <MineEditor
                  mode={editMode}
                  onModeChange={(m) => {
                    setEditMode(m)
                    setDraftPoints([])
                    setMeasureMode(false)
                    if (m !== 'navigate') setTab('plan')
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
                      targetRoomId:
                        targetRoomId === id ? null : targetRoomId,
                    })
                  }
                  onDeleteDeposit={(id) =>
                    patchMine({
                      deposits: deposits.filter((d) => d.id !== id),
                    })
                  }
                  onDeleteShaft={(id) =>
                    patchMine({ shafts: shafts.filter((s) => s.id !== id) })
                  }
                  targetRoomId={targetRoomId}
                  onTargetRoomChange={(id) =>
                    patchMine({ targetRoomId: id })
                  }
                  onUndo={undoMine}
                  canUndo={history.length > 0}
                  onExport={handleExport}
                  onImportFile={handleImportFile}
                  onResetData={() => {
                    setHistory((h) => [...h.slice(-24), mine])
                    setMine(defaultState())
                  }}
                  measureMode={measureMode}
                  onToggleMeasure={() => {
                    setMeasureMode((v) => !v)
                    setMeasureMeters(null)
                    setEditMode('navigate')
                    setTab('plan')
                  }}
                />
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <span className="brand">OYUK</span>
        <span>Plan · yeraltı · kesit · konum</span>
      </footer>
    </div>
  )
}
