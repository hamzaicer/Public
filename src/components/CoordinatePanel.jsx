import { formatCoord } from '../lib/geometry.js'

export default function CoordinatePanel({
  x,
  y,
  levelId,
  levels,
  onXChange,
  onYChange,
  onLevelChange,
  onProbe,
  compact = false,
}) {
  function submit(event) {
    event.preventDefault()
    onProbe()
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
          value={levelId}
          onChange={(e) => onLevelChange(e.target.value)}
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
            value={Number.isFinite(x) ? x : ''}
            onChange={(e) => onXChange(parseFloat(e.target.value))}
            placeholder="örn. 260"
            required
          />
        </label>
        <label className="field">
          <span>Y (kuzey)</span>
          <input
            type="number"
            step="0.1"
            value={Number.isFinite(y) ? y : ''}
            onChange={(e) => onYChange(parseFloat(e.target.value))}
            placeholder="örn. 120"
            required
          />
        </label>
      </div>

      <button type="submit" className="btn-primary btn-block">
        Konumu sorgula
      </button>

      <p className="coord-readout" aria-live="polite">
        Seçili nokta:{' '}
        <code>
          X {formatCoord(x)} · Y {formatCoord(y)}
        </code>
      </p>
    </form>
  )
}
