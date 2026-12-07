import { mineralMeta } from '../data/mine.js'
import { uid } from '../lib/store.js'

const MODES = [
  { id: 'navigate', label: 'Gezin' },
  { id: 'draw-room', label: 'Oda çiz' },
  { id: 'place-deposit', label: 'Damar koy' },
  { id: 'place-shaft', label: 'Kuyu koy' },
]

export default function MineEditor({
  mode,
  onModeChange,
  draftPoints,
  onFinishRoom,
  onCancelDraft,
  depositType,
  onDepositTypeChange,
  rooms,
  deposits,
  shafts,
  levelId,
  levels,
  onDeleteRoom,
  onDeleteDeposit,
  onDeleteShaft,
  targetRoomId,
  onTargetRoomChange,
  onUndo,
  canUndo,
  onExport,
  onImportFile,
  onResetData,
  measureMode,
  onToggleMeasure,
}) {
  const levelRooms = rooms.filter((r) => r.levelId === levelId)

  return (
    <section className="tool-panel">
      <div className="panel-head">
        <h2>Düzenle & alarm</h2>
        <p>
          Kat planına tıklayarak oda çizın, damar veya kuyu ekleyin. Hedef oda
          seçince giriş/çıkış uyarısı gelir.
        </p>
      </div>

      <div className="mode-row">
        <button
          type="button"
          className="btn-ghost mode-btn"
          disabled={!canUndo}
          onClick={onUndo}
        >
          Geri al
        </button>
        <button
          type="button"
          className={measureMode ? 'btn-primary mode-btn' : 'btn-ghost mode-btn'}
          onClick={onToggleMeasure}
        >
          Mesafe ölç
        </button>
        <button type="button" className="btn-ghost mode-btn" onClick={onExport}>
          Dışa aktar
        </button>
        <button
          type="button"
          className="btn-ghost mode-btn"
          onClick={() => document.getElementById('oyuk-import')?.click()}
        >
          İçe aktar
        </button>
        <button type="button" className="btn-ghost mode-btn" onClick={onResetData}>
          Sıfırla
        </button>
        <input
          id="oyuk-import"
          type="file"
          accept="application/json,.json"
          hidden
          onChange={onImportFile}
        />
      </div>

      <div className="mode-row">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={
              mode === m.id ? 'btn-primary mode-btn' : 'btn-ghost mode-btn'
            }
            onClick={() => onModeChange(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'draw-room' && (
        <div className="editor-hint">
          <p>
            Köşe noktalarını tıklayın ({draftPoints.length} nokta). En az 3
            nokta ile bitirin.
          </p>
          <div className="live-actions">
            <button
              type="button"
              className="btn-primary"
              disabled={draftPoints.length < 3}
              onClick={() => {
                const name = window.prompt('Oda adı', 'Yeni oda')
                if (!name) return
                onFinishRoom({
                  id: uid('r'),
                  levelId,
                  name,
                  kind: 'chamber',
                  points: draftPoints.map((p) => [
                    Number(p.x.toFixed(1)),
                    Number(p.y.toFixed(1)),
                  ]),
                })
              }}
            >
              Odayı kaydet
            </button>
            <button type="button" className="btn-ghost" onClick={onCancelDraft}>
              İptal
            </button>
          </div>
        </div>
      )}

      {mode === 'place-deposit' && (
        <label className="field">
          <span>Damar türü</span>
          <select
            value={depositType}
            onChange={(e) => onDepositTypeChange(e.target.value)}
          >
            {Object.entries(mineralMeta).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </label>
      )}

      {mode === 'place-shaft' && (
        <p className="editor-hint">
          Haritada kuyu noktasını tıklayın; tüm katlara bağlanır (0 … −50 m).
        </p>
      )}

      <label className="field">
        <span>Hedef oda (alarm)</span>
        <select
          value={targetRoomId || ''}
          onChange={(e) => onTargetRoomChange(e.target.value || null)}
        >
          <option value="">Kapalı</option>
          {rooms.map((r) => {
            const lvl = levels.find((l) => l.id === r.levelId)
            return (
              <option key={r.id} value={r.id}>
                {r.name} ({lvl?.label || r.levelId})
              </option>
            )
          })}
        </select>
      </label>

      <div className="result-block">
        <h3>Bu kattaki odalar</h3>
        <ul className="edit-list">
          {levelRooms.map((r) => (
            <li key={r.id}>
              <span>{r.name}</span>
              <button type="button" onClick={() => onDeleteRoom(r.id)}>
                Sil
              </button>
            </li>
          ))}
          {levelRooms.length === 0 && <li className="muted">Oda yok</li>}
        </ul>
      </div>

      <div className="result-block">
        <h3>Damarlar / kuyular</h3>
        <ul className="edit-list">
          {deposits
            .filter((d) => d.levelId === levelId)
            .map((d) => (
              <li key={d.id}>
                <span>
                  {mineralMeta[d.type]?.short} {d.label}
                </span>
                <button type="button" onClick={() => onDeleteDeposit(d.id)}>
                  Sil
                </button>
              </li>
            ))}
          {shafts.map((s) => (
            <li key={s.id}>
              <span>
                Kuyu {s.name} ({s.x.toFixed(0)}, {s.y.toFixed(0)})
              </span>
              <button type="button" onClick={() => onDeleteShaft(s.id)}>
                Sil
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
