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
import { CONTACT_EMAIL, codedToPlaylist, recycleBinItems } from '../data/desktopContent'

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
  profile: 'My Profile',
  music: 'Music — Songs I Coded To',
  trash: 'Recycle Bin',
  mail: 'Outlook Express',
  sites: 'Portfolio Sites',
}

const DEFAULT_POS: Record<AppId, { x: number; y: number }> = {
  profile: { x: 48, y: 28 },
  music: { x: 72, y: 40 },
  trash: { x: 96, y: 52 },
  mail: { x: 56, y: 36 },
  sites: { x: 64, y: 44 },
}

function Icon({
  label,
  onOpen,
  delay,
  children,
}: {
  label: string
  onOpen: () => void
  delay: number
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className="w98-icon"
      style={{ animationDelay: `${delay}ms` }}
      onDoubleClick={onOpen}
      onClick={onOpen}
    >
      <span className="w98-icon-art" aria-hidden>
        {children}
      </span>
      <span className="w98-icon-label">{label}</span>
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
      className={`w98-window ${wide ? 'w98-window--wide' : ''} ${focused ? 'is-focused' : ''}`}
      role="dialog"
      aria-label={title}
      style={{ left: pos.x, top: pos.y, zIndex: z }}
      onMouseDown={onFocus}
    >
      <div
        className={`w98-titlebar ${focused ? '' : 'w98-titlebar--dim'}`}
        onMouseDown={onTitleDown}
      >
        <span className="w98-titlebar-text">{title}</span>
        <div className="w98-titlebar-btns">
          <button type="button" className="w98-titlebar-btn" onClick={onMinimize} aria-label="Minimize">
            _
          </button>
          <button type="button" className="w98-titlebar-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
      </div>
      <div className="w98-window-body">{children}</div>
    </div>
  )
}

function ProfileApp() {
  const about = chapters.find((c) => c.id === 'about')
  const projects = chapters.find((c) => c.id === 'projects')
  return (
    <div className="w98-profile">
      <h2>My Profile</h2>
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
      <p className="w98-muted">Craft lives in the Music playlist and Recycle Bin too.</p>
    </div>
  )
}

function MusicApp({ stereo, onClick }: { stereo: StereoDeck; onClick: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="w98-music">
      <h2>Songs I Coded To</h2>
      <p className="w98-muted">
        Process playlist — put MP3s in <code>public/music/</code> and list them in{' '}
        <code>tracks.json</code>. You can also Open… files here to play through the desk speakers.
      </p>
      <div className="w98-coded-list" aria-label="Coded-to playlist">
        {codedToPlaylist.map((t) => (
          <div key={t.id} className="w98-coded-row">
            <strong>{t.title}</strong>
            <span>{t.artist}</span>
            <em>{t.note}</em>
          </div>
        ))}
      </div>
      <h3>Local deck</h3>
      <div className="w98-music-transport">
        <button
          type="button"
          className="w98-btn"
          onClick={() => {
            onClick()
            input.current?.click()
          }}
        >
          Open…
        </button>
        <button
          type="button"
          className="w98-btn"
          onClick={() => {
            onClick()
            stereo.togglePlay()
          }}
          disabled={!stereo.tracks.length}
        >
          {stereo.playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="w98-btn"
          onClick={() => {
            onClick()
            stereo.prevTrack()
          }}
          disabled={stereo.tracks.length < 2}
        >
          ◀◀
        </button>
        <button
          type="button"
          className="w98-btn"
          onClick={() => {
            onClick()
            stereo.nextTrack()
          }}
          disabled={stereo.tracks.length < 2}
        >
          ▶▶
        </button>
      </div>
      <label className="w98-vol">
        Volume
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={stereo.volume}
          onChange={(e) => stereo.setVolume01(Number(e.target.value))}
        />
      </label>
      <div className="w98-playlist">
        {stereo.tracks.length === 0 && (
          <p className="w98-muted">No local files yet — Open… to load MP3s.</p>
        )}
        {stereo.tracks.map((t, i) => (
          <button
            key={t.id}
            type="button"
            className={`w98-track ${i === stereo.index ? 'is-active' : ''}`}
            onClick={() => {
              onClick()
              stereo.goToTrack(i)
            }}
          >
            {i === stereo.index && stereo.playing ? '▶ ' : ''}
            {t.name}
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
    <div className="w98-trash">
      <h2>Recycle Bin</h2>
      <p className="w98-muted">Discarded ideas, failed experiments, funny commits.</p>
      <ul className="w98-trash-list">
        {recycleBinItems.map((item) => (
          <li key={item.id}>
            <div className="w98-trash-name">{item.name}</div>
            <div className="w98-trash-kind">{item.kind}</div>
            <div className="w98-muted">{item.detail}</div>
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
    const text = encodeURIComponent(
      `${body}\n\n—\n${name}${from ? ` <${from}>` : ''}`,
    )
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${text}`
    setSentHint(true)
  }

  return (
    <div className="w98-mail">
      <h2>New Message</h2>
      <p className="w98-muted">
        To: <strong>{CONTACT_EMAIL}</strong>
      </p>
      <label className="w98-field">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="w98-field">
        Your email
        <input type="email" value={from} onChange={(e) => setFrom(e.target.value)} />
      </label>
      <label className="w98-field">
        Message
        <textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <div className="w98-music-transport">
        <button type="button" className="w98-btn" onClick={sendMailto}>
          Send
        </button>
        <button type="button" className="w98-btn" onClick={copyEmail}>
          {copied ? 'Copied!' : 'Copy email'}
        </button>
        <a className="w98-btn w98-btn-link" href={`mailto:${CONTACT_EMAIL}`} onClick={onClick}>
          mailto:
        </a>
      </div>
      {sentHint && (
        <p className="w98-muted">Opening your mail client… if nothing happens, use Copy email.</p>
      )}
    </div>
  )
}

function BootPost({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 900)
    return () => window.clearTimeout(id)
  }, [onDone])

  return (
    <div className="w98-boot w98-boot--post" aria-live="polite">
      <pre>{`Award Modular BIOS v4.51PG
Copyright (C) 1984-98, Award Software

Memory Test: 65536K OK
Detecting IDE Primary Master ........ HDD
Detecting IDE Primary Slave ......... None

Press DEL to enter SETUP
`}</pre>
    </div>
  )
}

function BootStartup({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 1600)
    return () => window.clearTimeout(id)
  }, [onDone])

  return (
    <div className="w98-boot w98-boot--startup" aria-live="polite">
      <div className="w98-boot-cloud">
        <div className="w98-boot-logo">Windows 98</div>
        <div className="w98-boot-bar">
          <span />
        </div>
      </div>
    </div>
  )
}

export function Win98Desktop({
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
  const bootStarted = useRef(false)

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  // Boot sequence sounds + stages
  useEffect(() => {
    if (bootStage === 'post' && !bootStarted.current) {
      bootStarted.current = true
      onBusy(true)
      sfx.postBeep()
    }
    if (bootStage === 'startup') {
      sfx.startup()
    }
    if (bootStage === 'desktop') {
      onBusy(false)
      bootStarted.current = false
    }
    if (bootStage === 'idle') {
      bootStarted.current = false
    }
  }, [bootStage, onBusy, sfx])

  const finishPost = useCallback(() => onAdvanceBoot('startup'), [onAdvanceBoot])
  const finishStartup = useCallback(() => onFinishBoot(), [onFinishBoot])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuOpen) {
          setMenuOpen(false)
          return
        }
        if (focus) onCloseApp(focus)
        else if (bootStage === 'desktop') onLeave()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, onCloseApp, onLeave, bootStage, menuOpen])

  const click = useCallback(() => sfx.click(), [sfx])

  const openApp = useCallback(
    (id: AppId) => {
      click()
      onBusy(true)
      window.setTimeout(() => onBusy(false), 280)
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

  const time = clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const visible = openApps.filter((id) => !minimized.includes(id))

  if (bootStage === 'post') {
    return <BootPost onDone={finishPost} />
  }
  if (bootStage === 'startup') {
    return <BootStartup onDone={finishStartup} />
  }

  return (
    <div className={`w98-desktop ${busy ? 'w98-desktop--busy' : ''}`}>
      <div className={`w98-wallpaper w98-wallpaper--${timeOfDay}`} aria-hidden />

      <div className="w98-icons">
        <Icon label="My Profile" onOpen={() => openApp('profile')} delay={80}>
          <span className="w98-glyph w98-glyph--profile">👤</span>
        </Icon>
        <Icon label="Music" onOpen={() => openApp('music')} delay={180}>
          <span className="w98-glyph w98-glyph--music">🎵</span>
        </Icon>
        <Icon label="Outlook Express" onOpen={() => openApp('mail')} delay={280}>
          <span className="w98-glyph w98-glyph--mail">✉</span>
        </Icon>
        <Icon label="Recycle Bin" onOpen={() => openApp('trash')} delay={380}>
          <span className="w98-glyph w98-glyph--trash">🗑</span>
        </Icon>
      </div>

      {visible.map((id) => {
        const z = 10 + zOrder.indexOf(id)
        const focused = focus === id
        return (
          <WindowChrome
            key={id}
            id={id}
            title={APP_TITLE[id]}
            wide={id === 'profile' || id === 'music' || id === 'mail'}
            z={z}
            focused={focused}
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
          </WindowChrome>
        )
      })}

      <div className="w98-taskbar">
        <button
          type="button"
          className="w98-start"
          onClick={() => {
            click()
            setMenuOpen((v) => !v)
          }}
        >
          <span className="w98-start-logo" aria-hidden>
            ⊞
          </span>
          Start
        </button>
        {menuOpen && (
          <div className="w98-start-menu" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                click()
                onToggleTime()
                setMenuOpen(false)
              }}
            >
              Time of day: {timeOfDay === 'day' ? 'Day' : timeOfDay === 'afternoon' ? 'Afternoon' : 'Night'}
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
              Shut Down…
            </button>
          </div>
        )}
        <div className="w98-task-buttons">
          {openApps.map((id) => {
            const isMin = minimized.includes(id)
            const active = focus === id && !isMin
            return (
              <button
                key={id}
                type="button"
                className={`w98-task ${active ? 'is-active' : ''}`}
                onClick={() => {
                  if (isMin) restore(id)
                  else if (active) minimize(id)
                  else focusApp(id)
                }}
              >
                {APP_TITLE[id].split('—')[0].trim()}
              </button>
            )
          })}
        </div>
        <div className="w98-tray">
          <button
            type="button"
            className="w98-tray-tod"
            title="Cycle day / afternoon / night"
            onClick={() => {
              click()
              onToggleTime()
            }}
          >
            {timeOfDay === 'night' ? '☽' : '☀'}
          </button>
          <span className="w98-tray-clock">{time}</span>
        </div>
      </div>
    </div>
  )
}
