import * as THREE from 'three'

const W = 840
const H = 472

type Orb = { x: number; y: number; r: number; vx: number; vy: number; hue: number }

/** Animated Aura screensaver — drifting orbs + soft clock. */
export function createScreensaver() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4

  const orbs: Orb[] = Array.from({ length: 7 }, (_, i) => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 80 + Math.random() * 140,
    vx: (Math.random() - 0.5) * 28,
    vy: (Math.random() - 0.5) * 22,
    hue: i % 2 === 0 ? 14 : 255, // coral / violet-ish
  }))

  let last = 0

  function paint(t: number) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016)
    last = t

    // deep base
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, '#0a1028')
    g.addColorStop(0.5, '#160e32')
    g.addColorStop(1, '#2a0e3a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)

    for (const o of orbs) {
      o.x += o.vx * dt
      o.y += o.vy * dt
      if (o.x < -o.r) o.x = W + o.r
      if (o.x > W + o.r) o.x = -o.r
      if (o.y < -o.r) o.y = H + o.r
      if (o.y > H + o.r) o.y = -o.r

      const rad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r)
      if (o.hue < 100) {
        rad.addColorStop(0, 'rgba(255,122,89,0.55)')
        rad.addColorStop(0.45, 'rgba(255,122,89,0.12)')
        rad.addColorStop(1, 'rgba(255,122,89,0)')
      } else {
        rad.addColorStop(0, 'rgba(122,92,255,0.5)')
        rad.addColorStop(0.45, 'rgba(122,92,255,0.12)')
        rad.addColorStop(1, 'rgba(122,92,255,0)')
      }
      ctx.fillStyle = rad
      ctx.fillRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2)
    }

    // soft vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(0,0,0,0.45)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, W, H)

    // clock
    const now = new Date()
    const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    const date = now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    ctx.font = '300 72px IBM Plex Sans, sans-serif'
    ctx.fillText(time, W / 2, H / 2 - 18)
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '400 22px IBM Plex Sans, sans-serif'
    ctx.fillText(date, W / 2, H / 2 + 36)

    // brand whisper
    ctx.fillStyle = 'rgba(255,255,255,0.28)'
    ctx.font = '500 14px IBM Plex Sans, sans-serif'
    ctx.fillText('Computer?', W / 2, H - 36)

    // glare streak
    const glare = ctx.createLinearGradient(0, 0, W, H * 0.15)
    glare.addColorStop(0.36, 'rgba(255,255,255,0)')
    glare.addColorStop(0.37, 'rgba(255,255,255,0.08)')
    glare.addColorStop(0.5, 'rgba(255,255,255,0.03)')
    glare.addColorStop(0.51, 'rgba(255,255,255,0)')
    ctx.fillStyle = glare
    ctx.fillRect(0, 0, W, H)

    tex.needsUpdate = true
  }

  return { texture: tex, paint, dispose: () => tex.dispose() }
}
