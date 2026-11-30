import { chapters, type ChapterId } from '../data/discs'

type Props = {
  chapterId: ChapterId
  onBack: () => void
  onEject: () => void
}

export function ChapterView({ chapterId, onBack, onEject }: Props) {
  const chapter = chapters.find((c) => c.id === chapterId)
  if (!chapter) return null

  return (
    <div className="dvd-shell chapter-shell" role="dialog" aria-label={chapter.title}>
      <div className="dvd-vignette" />
      <div className="dvd-scanlines" />

      <header className="dvd-header chapter-header">
        <p className="dvd-eyebrow">Chapter</p>
        <h1 className="dvd-title">{chapter.title}</h1>
      </header>

      <div className="chapter-body">
        <p>{chapter.body}</p>

        {chapter.projects && (
          <ul className="project-list">
            {chapter.projects.map((p) => (
              <li key={p.name}>
                <div className="project-meta">
                  <strong>{p.name}</strong>
                  <span>{p.year}</span>
                </div>
                <p>{p.blurb}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="dvd-footer chapter-footer">
        <button type="button" onClick={onBack}>
          Title Menu
        </button>
        <button type="button" className="dvd-eject" onClick={onEject}>
          Eject Disc
        </button>
      </footer>
    </div>
  )
}
