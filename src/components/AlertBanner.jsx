export default function AlertBanner({ alerts }) {
  if (!alerts?.length) return null
  return (
    <div className="alert-stack" role="status" aria-live="polite">
      {alerts.map((a) => (
        <div
          key={a.id}
          className={
            a.kind === 'enter' ? 'alert-banner alert-enter' : 'alert-banner alert-leave'
          }
        >
          {a.text}
        </div>
      ))}
    </div>
  )
}
