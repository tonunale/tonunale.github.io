import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react'
import type { AppId, BootStage, TimeOfDay } from '../experience/usePlayerMachine'
import type { StereoDeck } from '../audio/useStereoDeck'
import type { Sfx } from '../audio/useSfx'
import { chapters } from '../data/discs'
import { CONTACT_EMAIL, portfolioSites, recycleBinItems } from '../data/desktopContent'

type Props = {
  bootStage: BootStage
  openApps: AppId[]
  minimized: AppId[]
  focus: AppId | null
  timeOfDay: TimeOfDay
  busy: boolean
  onAdvanceBoot: (stage: BootStage) => void
  onFinishBoot: () => void
  onOpen: (id: AppId) => void
  onCloseApp: (id?: AppId) => void
  onMinimize: (id: AppId) => void
  onRestore: (id: AppId) => void
  onFocus: (id: AppId) => void
  onLeave: () => void
  onToggleTime: () => void
  onBusy: (v: boolean) => void
  stereo: StereoDeck
  sfx: Sfx
}

const APP_TITLE: Record<AppId, string> = {
  profile: 'Profile',
  music: 'Music',
  trash: 'Trash',
  mail: 'Mail',
  sites: 'Sites',
}

const APP_ICON: Record<AppId, string> = {
  profile: 'P',
  music: '♪',
  trash: '⌫',
  mail: '@',
  sites: '◈',
}

const DEFAULT_POS: Record<AppId, { x: number; y: number }> = {
  profile: { x: 56, y: 48 },
  music: { x: 88, y: 64 },
  trash: { x: 120, y: 80 },
  mail: { x: 72, y: 56 },
  sites: { x: 64, y: 52 },
}

function DockIcon({
  label,
  onOpen,
  delay,
  accent,
  glyph,
}: {
  label: string
  onOpen: () => void
  delay: number
  accent: string
  glyph: string
}) {
  return (
    <button
      type="button"
      className="studio-dock-icon"
      style={{ animationDelay: `${delay}ms`, ['--accent' as string]: accent }}
      onClick={onOpen}
      title={label}
    >
      <span className="studio-dock-glyph" aria-hidden>
        {glyph}
      </span>
      <span className="studio-dock-tip">{label}</span>
    </button>
  )
}

function WindowChrome({
  id,
  title,
  wide,
  z,
  focused,
  pos,
  onPos,
  onFocus,
  onMinimize,
  onClose,
  children,
}: {
  id: AppId
  title: string
  wide?: boolean
  z: number
  focused: boolean
  pos: { x: number; y: number }
  onPos: (id: AppId, p: { x: number; y: number }) => void
  onFocus: () => void
  onMinimize: () => void
  onClose: () => void
  children: ReactNode
}) {
  const drag = useRef<{ ox: number; oy: number; sx: number; sy: number } | null>(null)

  const onTitleDown = (e: ReactMouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    onFocus()
    drag.current = { ox: e.clientX, oy: e.clientY, sx: pos.x, sy: pos.y }
    const onMove = (ev: MouseEvent) => {
      if (!drag.current) return
      onPos(id, {
        x: Math.max(0, drag.current.sx + (ev.clientX - drag.current.ox)),
        y: Math.max(0, drag.current.sy + (ev.clientY - drag.current.oy)),
      })
    }
    const onUp = () => {
      drag.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div
      className={`studio-window ${wide ? 'studio-window--wide' : ''} ${focused ? 'is-focused' : ''}`}
      role="dialog"
      aria-label={title}
      style={{ left: pos.x, top: pos.y, zIndex: z }}
      onMouseDown={onFocus}
    >
      <div className="studio-titlebar" onMouseDown={onTitleDown}>
        <div className="studio-traffic">
          <button type="button" className="studio-dot studio-dot--close" onClick={onClose} aria-label="Close" />
          <button type="button" className="studio-dot studio-dot--min" onClick={onMinimize} aria-label="Minimize" />
          <span className="studio-dot studio-dot--max" aria-hidden />
        </div>
        <span className="studio-title">{title}</span>
      </div>
      <div className="studio-window-body">{children}</div>
    </div>
  )
}

function ProfileApp() {
  const about = chapters.find((c) => c.id === 'about')
  const projects = chapters.find((c) => c.id === 'projects')
  return (
    <div className="studio-app">
      <h2>Profile</h2>
      <p>{about?.body ?? 'Portfolio profile placeholder.'}</p>
      <h3>Selected Works</h3>
      <ul>
        {(projects?.projects ?? []).map((p) => (
          <li key={p.name}>
            <strong>{p.name}</strong> <em>({p.year})</em>
            <div>{p.blurb}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function openPortfolioSite(href: string) {
  window.open(href, '_blank', 'noopener,noreferrer')
}

function SitesApp({
  highlightId,
  onOpenSite,
}: {
  highlightId: string | null
  onOpenSite: (href: string) => void
}) {
  return (
    <div className="studio-app">
      <h2>Portfolio Sites</h2>
      <p className="studio-muted">
        Your previous GitHub Pages projects — click Open to visit each site.
      </p>
      <div className="studio-sites-grid">
        {portfolioSites.map((site) => (
          <div
            key={site.id}
            className={`studio-site-card ${highlightId === site.id ? 'is-active' : ''}`}
            style={{ ['--site-accent' as string]: site.accent }}
          >
            <div className="studio-site-mark" aria-hidden>
              {site.id === 'classic' ? 'C' : site.id}
            </div>
            <div className="studio-site-meta">
              <strong>{site.name}</strong>
              <em>{site.year}</em>
              <span>{site.tagline}</span>
              <span className="studio-site-status">{site.status}</span>
              <button
                type="button"
                className="studio-btn"
                style={{ marginTop: 6, width: 'fit-content' }}
                onClick={() => onOpenSite(site.href)}
              >
                Open
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DesktopSiteIcon({
  name,
  glyph,
  accent,
  delay,
  onOpen,
}: {
  name: string
  glyph: string
  accent: string
  delay: number
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      className="studio-desk-icon"
      style={{ animationDelay: `${delay}ms`, ['--accent' as string]: accent }}
      onClick={onOpen}
      title={name}
    >
      <span className="studio-desk-icon-art" aria-hidden>
        {glyph}
      </span>
      <span className="studio-desk-icon-label">{name}</span>
    </button>
  )
}

function MusicApp({ stereo, onClick }: { stereo: StereoDeck; onClick: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="studio-app">
      <h2>Songs I Coded To</h2>
      <p className="studio-muted">Process playlist — real MP3s from the music folder. Click a track to play.</p>
      <div className="studio-transport">
        <button type="button" className="studio-btn" onClick={() => { onClick(); input.current?.click() }}>
          Open…
        </button>
        <button
          type="button"
          className="studio-btn"
          onClick={() => { onClick(); stereo.togglePlay() }}
          disabled={!stereo.tracks.length}
        >
          {stereo.playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="studio-btn" onClick={() => { onClick(); stereo.prevTrack() }} disabled={stereo.tracks.length < 2}>
          ‹‹
        </button>
        <button type="button" className="studio-btn" onClick={() => { onClick(); stereo.nextTrack() }} disabled={stereo.tracks.length < 2}>
          ››
        </button>
      </div>
      <label className="studio-vol">
        Volume
        <input type="range" min={0} max={1} step={0.01} value={stereo.volume} onChange={(e) => stereo.setVolume01(Number(e.target.value))} />
      </label>
      <div className="studio-coded-list studio-coded-list--playable">
        {stereo.tracks.length === 0 && <p className="studio-muted">No tracks loaded yet.</p>}
        {stereo.tracks.map((t, i) => (
          <button
            key={t.id}
            type="button"
            className={`studio-coded-row studio-coded-row--btn ${i === stereo.index ? 'is-active' : ''}`}
            onClick={() => {
              onClick()
              stereo.goToTrack(i)
            }}
          >
            <strong>
              {i === stereo.index && stereo.playing ? '▶ ' : ''}
              {t.name}
            </strong>
            <span>{t.artist ?? ''}</span>
            <em>{t.note ?? ''}</em>
          </button>
        ))}
      </div>
      <input
        ref={input}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/*,.mp3"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) stereo.addFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}

function TrashApp() {
  return (
    <div className="studio-app">
      <h2>Trash</h2>
      <p className="studio-muted">Discarded ideas, failed experiments, funny commits.</p>
      <ul className="studio-trash-list">
        {recycleBinItems.map((item) => (
          <li key={item.id}>
            <div className="studio-trash-name">{item.name}</div>
            <div className="studio-trash-kind">{item.kind}</div>
            <div className="studio-muted">{item.detail}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MailApp({ onClick }: { onClick: () => void }) {
  const [name, setName] = useState('')
  const [from, setFrom] = useState('')
  const [body, setBody] = useState('')
  const [copied, setCopied] = useState(false)
  const [sentHint, setSentHint] = useState(false)

  const copyEmail = async () => {
    onClick()
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const sendMailto = () => {
    onClick()
    const subject = encodeURIComponent(`Portfolio note from ${name || 'someone'}`)
    const text = encodeURIComponent(`${body}\n\n—\n${name}${from ? ` <${from}>` : ''}`)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${text}`
    setSentHint(true)
  }

  return (
    <div className="studio-app">
      <h2>New Message</h2>
      <p className="studio-muted">
        To: <strong>{CONTACT_EMAIL}</strong>
      </p>
      <label className="studio-field">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="studio-field">
        Your email
        <input type="email" value={from} onChange={(e) => setFrom(e.target.value)} />
      </label>
      <label className="studio-field">
        Message
        <textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <div className="studio-transport">
        <button type="button" className="studio-btn studio-btn--accent" onClick={sendMailto}>
          Send
        </button>
        <button type="button" className="studio-btn" onClick={copyEmail}>
          {copied ? 'Copied!' : 'Copy email'}
        </button>
        <a className="studio-btn" href={`mailto:${CONTACT_EMAIL}`} onClick={onClick}>
          mailto
        </a>
      </div>
      {sentHint && <p className="studio-muted">Opening your mail client…</p>}
    </div>
  )
}

function BootSplash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 1400)
    return () => window.clearTimeout(id)
  }, [onDone])
  return (
    <div className="studio-boot" aria-live="polite">
      <div className="studio-boot-mark">OS?</div>
      <div className="studio-boot-bar">
        <span />
      </div>
    </div>
  )
}

export function StudioDesktop({
  bootStage,
  openApps,
  minimized,
  focus,
  timeOfDay,
  busy,
  onAdvanceBoot,
  onFinishBoot,
  onOpen,
  onCloseApp,
  onMinimize,
  onRestore,
  onFocus,
  onLeave,
  onToggleTime,
  onBusy,
  stereo,
  sfx,
}: Props) {
  const [clock, setClock] = useState(() => new Date())
  const [positions, setPositions] = useState(DEFAULT_POS)
  const [zOrder, setZOrder] = useState<AppId[]>([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [siteFocus, setSiteFocus] = useState<string | null>(null)
  const bootStarted = useRef(false)

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (bootStage === 'post' && !bootStarted.current) {
      bootStarted.current = true
      onBusy(true)
      sfx.postBeep()
    }
    if (bootStage === 'startup') sfx.startup()
    if (bootStage === 'desktop') {
      onBusy(false)
      bootStarted.current = false
    }
    if (bootStage === 'idle') bootStarted.current = false
  }, [bootStage, onBusy, sfx])

  const finishPost = useCallback(() => onAdvanceBoot('startup'), [onAdvanceBoot])
  const finishStartup = useCallback(() => onFinishBoot(), [onFinishBoot])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (menuOpen) {
        setMenuOpen(false)
        return
      }
      if (focus) onCloseApp(focus)
      else if (bootStage === 'desktop') onLeave()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, onCloseApp, onLeave, bootStage, menuOpen])

  const click = useCallback(() => sfx.click(), [sfx])

  const openApp = useCallback(
    (id: AppId) => {
      click()
      onBusy(true)
      window.setTimeout(() => onBusy(false), 220)
      onOpen(id)
      sfx.windowOpen()
      setZOrder((prev) => [...prev.filter((a) => a !== id), id])
    },
    [click, onBusy, onOpen, sfx],
  )

  const close = useCallback(
    (id: AppId) => {
      click()
      sfx.windowClose()
      onCloseApp(id)
    },
    [click, onCloseApp, sfx],
  )

  const minimize = useCallback(
    (id: AppId) => {
      click()
      sfx.minimize()
      onMinimize(id)
    },
    [click, onMinimize, sfx],
  )

  const restore = useCallback(
    (id: AppId) => {
      click()
      onRestore(id)
      setZOrder((prev) => [...prev.filter((a) => a !== id), id])
    },
    [click, onRestore],
  )

  const focusApp = useCallback(
    (id: AppId) => {
      onFocus(id)
      setZOrder((prev) => [...prev.filter((a) => a !== id), id])
    },
    [onFocus],
  )

  const setPos = useCallback((id: AppId, p: { x: number; y: number }) => {
    setPositions((prev) => ({ ...prev, [id]: p }))
  }, [])

  const time = clock.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const visible = openApps.filter((id) => !minimized.includes(id))

  if (bootStage === 'post' || bootStage === 'startup') {
    return (
      <BootSplash
        onDone={bootStage === 'post' ? finishPost : finishStartup}
      />
    )
  }

  return (
    <div className={`studio-desktop ${busy ? 'studio-desktop--busy' : ''} studio-desktop--${timeOfDay}`}>
      <div className="studio-wallpaper" aria-hidden />

      <div className="studio-desk-icons" aria-label="Portfolio sites">
        {portfolioSites
          .filter((site) => site.desktop)
          .map((site, i) => (
            <DesktopSiteIcon
              key={site.id}
              name={site.name}
              glyph={site.id}
              accent={site.accent}
              delay={80 + i * 70}
              onOpen={() => {
                click()
                setSiteFocus(site.id)
                openPortfolioSite(site.href)
                openApp('sites')
              }}
            />
          ))}
      </div>

      <header className="studio-menubar">
        <button
          type="button"
          className="studio-menu-brand"
          onClick={() => {
            click()
            setMenuOpen((v) => !v)
          }}
        >
          OS?
        </button>
        <span>Computer?</span>
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <div className="studio-menubar-right">
          <button
            type="button"
            className="studio-tod"
            onClick={() => {
              click()
              onToggleTime()
            }}
            title="Day cycle"
          >
            {timeOfDay === 'night' ? '☽' : '☀'}
          </button>
          <span>{time}</span>
        </div>
        {menuOpen && (
          <div className="studio-menu" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                click()
                onToggleTime()
                setMenuOpen(false)
              }}
            >
              {timeOfDay === 'day'
                ? 'Switch to afternoon'
                : timeOfDay === 'afternoon'
                  ? 'Switch to night'
                  : 'Switch to day'}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                click()
                setMenuOpen(false)
                onLeave()
              }}
            >
              Sleep / leave desk
            </button>
          </div>
        )}
      </header>

      {visible.map((id) => (
        <WindowChrome
          key={id}
          id={id}
          title={APP_TITLE[id]}
          wide={id === 'profile' || id === 'music' || id === 'mail' || id === 'sites'}
          z={10 + zOrder.indexOf(id)}
          focused={focus === id}
          pos={positions[id]}
          onPos={setPos}
          onFocus={() => focusApp(id)}
          onMinimize={() => minimize(id)}
          onClose={() => close(id)}
        >
          {id === 'profile' && <ProfileApp />}
          {id === 'music' && <MusicApp stereo={stereo} onClick={click} />}
          {id === 'trash' && <TrashApp />}
          {id === 'mail' && <MailApp onClick={click} />}
          {id === 'sites' && (
            <SitesApp
              highlightId={siteFocus}
              onOpenSite={(href) => {
                click()
                openPortfolioSite(href)
              }}
            />
          )}
        </WindowChrome>
      ))}

      <nav className="studio-dock" aria-label="Apps">
        <DockIcon label="Profile" glyph={APP_ICON.profile} accent="#3b82f6" delay={60} onOpen={() => openApp('profile')} />
        <DockIcon
          label="Sites"
          glyph={APP_ICON.sites}
          accent="#14b8a6"
          delay={90}
          onOpen={() => {
            setSiteFocus(null)
            openApp('sites')
          }}
        />
        <DockIcon label="Music" glyph={APP_ICON.music} accent="#ec4899" delay={120} onOpen={() => openApp('music')} />
        <DockIcon label="Mail" glyph={APP_ICON.mail} accent="#f59e0b" delay={180} onOpen={() => openApp('mail')} />
        <DockIcon label="Trash" glyph={APP_ICON.trash} accent="#64748b" delay={240} onOpen={() => openApp('trash')} />
        {openApps.map((id) => {
          const isMin = minimized.includes(id)
          if (!isMin) return null
          return (
            <button key={`min-${id}`} type="button" className="studio-dock-icon is-min" onClick={() => restore(id)} title={APP_TITLE[id]}>
              <span className="studio-dock-glyph">{APP_ICON[id]}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
