type Props = {
  visible: boolean
  onInsert?: () => void
}

export function HudHint({ visible, onInsert }: Props) {
  if (!visible) return null
  return (
    <div className="hud-hint">
      <p className="hud-brand">Timothy&apos;s Portfolio</p>
      <p className="hud-line">Click the monitor to use the computer</p>
      {onInsert && (
        <button type="button" className="hud-insert" onClick={onInsert}>
          Use Computer
        </button>
      )}
    </div>
  )
}
