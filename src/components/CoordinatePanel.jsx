import { useEffect, useRef, useState } from 'react'
import { formatCoord } from '../lib/geometry.js'

/**
 * Taslak X/Y: yazarken canlı konumu değiştirmez.
 * Odaklanınca takip kesilir; “Konumu sorgula” ile kilitlenir.
 */
export default function CoordinatePanel({
  x,
  y,
  levelId,
  levels,
  onCommit,
  onHaltTracking,
  live = false,
  compact = false,
}) {
  const [draftX, setDraftX] = useState(x)
  const [draftY, setDraftY] = useState(y)
  const [draftLevel, setDraftLevel] = useState(levelId)
  const editingRef = useRef(false)

  // Canlı takipte her zaman senkron; yazarken yalnızca elle düzenlemede kilitle
  useEffect(() => {
    if (live || !editingRef.current) setDraftX(x)
  }, [x, live])
  useEffect(() => {
    if (live || !editingRef.current) setDraftY(y)
  }, [y, live])
  useEffect(() => {
    if (live || !editingRef.current) setDraftLevel(levelId)
  }, [levelId, live])

  function beginEdit() {
    editingRef.current = true
    onHaltTracking?.()
  }

  function endEdit() {
    editingRef.current = false
  }

  function submit(event) {
    event.preventDefault()
    const px = typeof draftX === 'number' ? draftX : parseFloat(draftX)
    const py = typeof draftY === 'number' ? draftY : parseFloat(draftY)
    if (!Number.isFinite(px) || !Number.isFinite(py)) return
    editingRef.current = false
    onHaltTracking?.()
    onCommit?.(Number(px), Number(py), draftLevel)
  }

  return (
    <form
      className={compact ? 'coord-panel coord-compact' : 'coord-panel'}
      onSubmit={submit}
    >
      <div className="panel-head">
        <h2>Koordinat</h2>
        {!compact && (
          <p>Metre cinsinden yerel grid. Kat seçip sorgulayın.</p>
        )}
      </div>

      <label className="field">
        <span>Kat / derinlik</span>
        <select
          value={draftLevel}
          onFocus={beginEdit}
          onBlur={endEdit}
          onChange={(e) => {
            beginEdit()
            setDraftLevel(e.target.value)
          }}
          aria-label="Maden katı"
        >
          {levels.map((level) => (
            <option key={level.id} value={level.id}>
              {level.label}
            </option>
          ))}
        </select>
      </label>

      <div className="field-row">
        <label className="field">
          <span>X (doğu)</span>
          <input
            type="number"
            step="0.1"
            value={draftX === '' || !Number.isFinite(draftX) ? '' : draftX}
            onFocus={beginEdit}
            onBlur={endEdit}
            onChange={(e) => {
              beginEdit()
              const v = e.target.value
              setDraftX(v === '' ? '' : parseFloat(v))
            }}
            placeholder="örn. 260"
            required
          />
        </label>
        <label className="field">
          <span>Y (kuzey)</span>
          <input
            type="number"
            step="0.1"
            value={draftY === '' || !Number.isFinite(draftY) ? '' : draftY}
            onFocus={beginEdit}
            onBlur={endEdit}
            onChange={(e) => {
              beginEdit()
              const v = e.target.value
              setDraftY(v === '' ? '' : parseFloat(v))
            }}
            placeholder="örn. 120"
            required
          />
        </label>
      </div>

      <button type="submit" className="btn-primary btn-block">
        Konumu sorgula
      </button>

      <p className="coord-readout" aria-live="polite">
        Aktif konum:{' '}
        <code>
          X {formatCoord(x)} · Y {formatCoord(y)}
        </code>
      </p>
    </form>
  )
}
