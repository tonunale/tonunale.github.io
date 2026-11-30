import { useEffect, useState } from 'react'
import { chapters, portfolioDisc, type ChapterId } from '../data/discs'

type Props = {
  visible: boolean
  onSelect: (id: ChapterId) => void
  onEject: () => void
  onBeep: () => void
  onSelectSfx: () => void
}

export function DvdMenu({ visible, onSelect, onEject, onBeep, onSelectSfx }: Props) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setIndex((i) => (i + 1) % chapters.length)
        onBeep()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setIndex((i) => (i - 1 + chapters.length) % chapters.length)
        onBeep()
      } else if (e.key === 'Enter') {
        e.preventDefault()
        onSelectSfx()
        onSelect(chapters[index].id)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        onEject()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, index, onSelect, onEject, onBeep, onSelectSfx])

  if (!visible) return null

  return (
    <div className="dvd-shell" role="dialog" aria-label="Disc title menu">
      <div className="dvd-vignette" />
      <div className="dvd-scanlines" />
      <div className="dvd-grain" />

      <header className="dvd-header">
        <p className="dvd-eyebrow">{portfolioDisc.subtitle}</p>
        <h1 className="dvd-title">{portfolioDisc.title}</h1>
        <p className="dvd-sub">{portfolioDisc.labelLine}</p>
      </header>

      <nav className="dvd-nav" aria-label="Chapters">
        <ul>
          {chapters.map((ch, i) => (
            <li key={ch.id}>
              <button
                type="button"
                className={i === index ? 'is-active' : undefined}
                onMouseEnter={() => {
                  setIndex(i)
                  onBeep()
                }}
                onClick={() => {
                  onSelectSfx()
                  onSelect(ch.id)
                }}
              >
                <span className="dvd-cursor" aria-hidden>
                  {i === index ? '▶' : ''}
                </span>
                <span>{ch.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <footer className="dvd-footer">
        <button type="button" className="dvd-eject" onClick={onEject}>
          Eject Disc
        </button>
        <p className="dvd-hint">↑↓ Select · Enter Play · Esc Eject</p>
      </footer>
    </div>
  )
}
