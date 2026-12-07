import { formatLatLng } from '../lib/geo.js'

export default function SiteSettings({ geoAnchor, onChange, onReset }) {
  function setField(key, value) {
    onChange({ ...geoAnchor, [key]: value })
  }

  return (
    <section className="tool-panel">
      <div className="panel-head">
        <h2>Saha referansı</h2>
        <p>
          Kuyu ağzı lat/lng’yi girin; yerel grid bu noktaya bağlanır. X doğu, Y
          kuzey (metre).
        </p>
      </div>

      <div className="field-row stacked">
        <label className="field">
          <span>Enlem (lat)</span>
          <input
            type="number"
            step="0.000001"
            value={geoAnchor.originLat}
            onChange={(e) => setField('originLat', parseFloat(e.target.value))}
          />
        </label>
        <label className="field">
          <span>Boylam (lng)</span>
          <input
            type="number"
            step="0.000001"
            value={geoAnchor.originLng}
            onChange={(e) => setField('originLng', parseFloat(e.target.value))}
          />
        </label>
      </div>

      <div className="field-row stacked">
        <label className="field">
          <span>Grid X (m)</span>
          <input
            type="number"
            step="0.1"
            value={geoAnchor.originMineX}
            onChange={(e) =>
              setField('originMineX', parseFloat(e.target.value))
            }
          />
        </label>
        <label className="field">
          <span>Grid Y (m)</span>
          <input
            type="number"
            step="0.1"
            value={geoAnchor.originMineY}
            onChange={(e) =>
              setField('originMineY', parseFloat(e.target.value))
            }
          />
        </label>
      </div>

      <label className="field">
        <span>Etiket</span>
        <input
          type="text"
          value={geoAnchor.label || ''}
          onChange={(e) => setField('label', e.target.value)}
        />
      </label>

      <p className="coord-readout">
        Referans:{' '}
        <code>
          {formatLatLng(geoAnchor.originLat, geoAnchor.originLng)} → X{' '}
          {geoAnchor.originMineX}, Y {geoAnchor.originMineY}
        </code>
      </p>

      <button type="button" className="btn-ghost btn-block" onClick={onReset}>
        Varsayılana dön
      </button>
    </section>
  )
}
