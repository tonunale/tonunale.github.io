import type { TimeOfDay } from '../experience/usePlayerMachine'
import type { StereoDeck } from '../audio/useStereoDeck'

const STOPS: { id: TimeOfDay; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'night', label: 'Night' },
]

type Props = {
  value: TimeOfDay
  onChange: (next: TimeOfDay) => void
  onInteract?: () => void
  stereo: StereoDeck
  /** Keep music controls visible even when sky slider is hidden */
  musicOnly?: boolean
}

export function DayCycleSlider({
  value,
  onChange,
  onInteract,
  stereo,
  musicOnly = false,
}: Props) {
  const index = Math.max(
    0,
    STOPS.findIndex((s) => s.id === value),
  )
  const title = stereo.current?.name ?? 'No track'
  const artist = stereo.current?.artist

  return (
    <div className={`day-cycle ${musicOnly ? 'day-cycle--music-only' : ''}`}>
      {!musicOnly && (
        <div className="day-cycle-block" role="group" aria-label="Time of day">
          <p className="day-cycle-title">Sky</p>
          <input
            className="day-cycle-range"
            type="range"
            min={0}
            max={2}
            step={1}
            value={index}
            aria-valuetext={STOPS[index]?.label}
            onPointerDown={() => onInteract?.()}
            onChange={(e) => {
              const next = STOPS[Number(e.target.value)]
              if (next) onChange(next.id)
            }}
          />
          <div className="day-cycle-labels">
            {STOPS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={s.id === value ? 'is-active' : undefined}
                onClick={() => {
                  onInteract?.()
                  onChange(s.id)
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="day-cycle-block day-cycle-music" role="group" aria-label="Room music">
        <p className="day-cycle-title">Speakers</p>
        <p className="music-now" title={artist ? `${title} — ${artist}` : title}>
          {title}
        </p>
        {artist && <p className="music-artist">{artist}</p>}
        <div className="music-controls">
          <button
            type="button"
            className="music-btn"
            aria-label="Previous track"
            onClick={() => {
              onInteract?.()
              stereo.prevTrack()
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="music-btn music-btn--play"
            aria-label={stereo.playing ? 'Pause' : 'Play'}
            onClick={() => {
              onInteract?.()
              stereo.togglePlay()
            }}
          >
            {stereo.playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className="music-btn"
            aria-label="Next track"
            onClick={() => {
              onInteract?.()
              stereo.nextTrack()
            }}
          >
            ›
          </button>
        </div>
        <label className="music-vol">
          <span>Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(stereo.volume * 100)}
            onPointerDown={() => onInteract?.()}
            onChange={(e) => stereo.setVolume01(Number(e.target.value) / 100)}
          />
        </label>
      </div>
    </div>
  )
}
