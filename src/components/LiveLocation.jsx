import { useEffect, useRef, useState } from 'react'
import { demoWalkPath } from '../data/geo.js'
import {
  formatLatLng,
  googleMapsEmbedUrl,
  googleMapsOpenUrl,
  latLngToMine,
  mineToLatLng,
  parseMapsInput,
} from '../lib/geo.js'
import { formatCoord } from '../lib/geometry.js'

const PRESETS = [
  { label: 'Kuyu ağzı', x: 35, y: 130, levelId: 'l0' },
  { label: 'Ana galeri kapı', x: 45, y: 130, levelId: 'l10' },
  { label: 'Malzeme / Ag', x: 100, y: 180, levelId: 'l10' },
  { label: 'Doğu Au yoğun', x: 300, y: 110, levelId: 'l25' },
  { label: 'Mezar −25', x: 310, y: 150, levelId: 'l25' },
  { label: 'Altın −50', x: 160, y: 90, levelId: 'l50' },
  { label: 'Mezar −50', x: 55, y: 145, levelId: 'l50' },
]

export default function LiveLocation({
  mineX,
  mineY,
  geoAnchor,
  tracking,
  onTrackingChange,
  onPosition,
  trailLength,
  onJumpPreset,
}) {
  const [mapsInput, setMapsInput] = useState('')
  const [parseError, setParseError] = useState('')
  const [geoError, setGeoError] = useState('')
  const [accuracy, setAccuracy] = useState(null)
  const [heading, setHeading] = useState(null)
  const [demo, setDemo] = useState(false)
  const watchRef = useRef(null)
  const demoRef = useRef(null)
  const demoIndex = useRef(0)

  const geo = mineToLatLng(mineX, mineY, geoAnchor)
  const embedSrc = googleMapsEmbedUrl(geo.lat, geo.lng)

  useEffect(() => {
    return () => {
      stopWatch()
      stopDemo()
      // Sekmeden çıkınca App’te “Canlı takip” takılı kalmasın
      onTrackingChange(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // App kilitleyince (sorgula / harita tık) tracking=false → yerel izlemeyi kes
  useEffect(() => {
    if (!tracking) {
      stopWatch()
      stopDemo()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracking])

  function stopWatch() {
    if (watchRef.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchRef.current)
      watchRef.current = null
    }
  }

  function stopDemo() {
    if (demoRef.current != null) {
      clearInterval(demoRef.current)
      demoRef.current = null
    }
    setDemo(false)
  }

  function applyLatLng(lat, lng, meta = {}) {
    const mine = latLngToMine(lat, lng, geoAnchor)
    onPosition({
      x: mine.x,
      y: mine.y,
      lat,
      lng,
      accuracy: meta.accuracy ?? null,
      source: meta.source ?? 'maps',
    })
    if (meta.accuracy != null) setAccuracy(meta.accuracy)
  }

  function handleImport(event) {
    event.preventDefault()
    const parsed = parseMapsInput(mapsInput)
    if (!parsed) {
      setParseError(
        'Geçerli lat,lng veya Google Maps linki yapıştırın (ör. 41.456, 31.789).',
      )
      return
    }
    setParseError('')
    stopWatch()
    stopDemo()
    onTrackingChange(false)
    applyLatLng(parsed.lat, parsed.lng, { source: 'google-maps' })
  }

  function startGps() {
    setGeoError('')
    stopDemo()
    if (!navigator.geolocation) {
      setGeoError('Bu tarayıcı konum servisini desteklemiyor.')
      return
    }
    onTrackingChange(true)
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy: acc, heading: hdg } =
          pos.coords
        if (Number.isFinite(hdg)) setHeading(hdg)
        applyLatLng(latitude, longitude, {
          accuracy: acc,
          source: 'gps',
        })
      },
      (err) => {
        setGeoError(err.message || 'Konum alınamadı.')
        onTrackingChange(false)
        stopWatch()
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000,
      },
    )
  }

  function stopTracking() {
    stopWatch()
    stopDemo()
    onTrackingChange(false)
  }

  function startDemoWalk() {
    stopWatch()
    setGeoError('')
    setDemo(true)
    onTrackingChange(true)
    demoIndex.current = 0
    const step = () => {
      const point = demoWalkPath[demoIndex.current % demoWalkPath.length]
      const ll = mineToLatLng(point.x, point.y, geoAnchor)
      onPosition({
        x: point.x,
        y: point.y,
        lat: ll.lat,
        lng: ll.lng,
        accuracy: 3,
        source: 'demo',
      })
      setAccuracy(3)
      demoIndex.current += 1
    }
    step()
    demoRef.current = setInterval(step, 1200)
  }

  return (
    <section className="live-panel">
      <div className="panel-head">
        <h2>Canlı konum</h2>
        <p>
          Google Maps koordinatı veya GPS ile yürüyün; kat planında odanın
          neresinde olduğunuz güncellenir. Yeraltıda GPS zayıf olabilir — o
          zaman demo yürüyüşü kullanın.
        </p>
      </div>

      <div className="live-actions">
        {!tracking ? (
          <>
            <button type="button" className="btn-primary" onClick={startGps}>
              GPS ile takip et
            </button>
            <button type="button" className="btn-ghost" onClick={startDemoWalk}>
              Demo yürüyüş
            </button>
          </>
        ) : (
          <button type="button" className="btn-ghost" onClick={stopTracking}>
            Takibi durdur
          </button>
        )}
      </div>

      {geoError && <p className="live-error">{geoError}</p>}
      {demo && (
        <p className="live-badge">Demo yürüyüş aktif — örnek galeri rotası</p>
      )}
      {tracking && !demo && (
        <p className="live-badge">GPS takibi açık · iz {trailLength} nokta</p>
      )}

      <div className="preset-row">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="btn-ghost preset-btn"
            onClick={() => onJumpPreset?.(p)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <form className="maps-import" onSubmit={handleImport}>
        <label className="field">
          <span>Google Maps linki veya lat, lng</span>
          <input
            type="text"
            value={mapsInput}
            onChange={(e) => setMapsInput(e.target.value)}
            placeholder="41.45612, 31.78945 veya maps.google.com/..."
            inputMode="text"
            autoComplete="off"
          />
        </label>
        {parseError && <p className="live-error">{parseError}</p>}
        <button type="submit" className="btn-primary btn-block">
          Haritadan koordinat çek
        </button>
      </form>

      <dl className="result-meta live-meta">
        <div>
          <dt>WGS84</dt>
          <dd>
            <code>{formatLatLng(geo.lat, geo.lng)}</code>
          </dd>
        </div>
        <div>
          <dt>Maden grid</dt>
          <dd>
            <code>
              X {formatCoord(mineX)} · Y {formatCoord(mineY)}
            </code>
          </dd>
        </div>
        <div>
          <dt>Doğruluk</dt>
          <dd>{accuracy != null ? `±${Math.round(accuracy)} m` : '—'}</dd>
        </div>
        <div>
          <dt>Pusula</dt>
          <dd>
            {heading != null && Number.isFinite(heading)
              ? `${Math.round(heading)}°`
              : '—'}
          </dd>
        </div>
      </dl>

      <div className="gmap-frame">
        <iframe
          title="Google Maps konum"
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <a
        className="gmap-open"
        href={googleMapsOpenUrl(geo.lat, geo.lng)}
        target="_blank"
        rel="noreferrer"
      >
        Google Maps’te aç
      </a>
    </section>
  )
}
