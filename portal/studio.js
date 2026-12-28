const theme = document.querySelector('.theme')
try {
  document.documentElement.classList.toggle('dark', localStorage.getItem('tp.theme') === 'dark')
} catch {}
theme.hidden = false
theme.onclick = () => {
  const dark = document.documentElement.classList.toggle('dark')
  try {
    localStorage.setItem('tp.theme', dark ? 'dark' : 'light')
  } catch {}
}

// Generate an original contour illustration at the actual panel resolution.
const surface = document.querySelector('canvas')
const c = surface.getContext('2d')
function draw() {
  const w = surface.clientWidth,
    h = surface.clientHeight
  if (!w || !h) return
  const pixelRatio = Math.min(2.5, window.devicePixelRatio || 1)
  surface.width = Math.round(w * pixelRatio)
  surface.height = Math.round(h * pixelRatio)
  c.scale(pixelRatio, pixelRatio)
  let seed = 815
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function glow(x, y, r, rgba) {
    const light = c.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, rgba)
    light.addColorStop(1, 'rgba(0,150,100,0)')
    c.fillStyle = light
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  glow(w * 0.82, h * 0.27, Math.min(w, h) * 0.56, 'rgba(29,255,163,.25)')
  glow(w * 0.15, h * 0.55, Math.min(w, h) * 0.55, 'rgba(8,236,197,.14)')
  for (let i = 0; i < (w * h) / 530; i++) {
    c.fillStyle = 'rgba(185,255,224,' + rand() * 0.52 + ')'
    const s = 0.25 + rand() * 1.05
    c.fillRect(rand() * w, rand() * h, s, s)
  }
  const compact = w > h * 1.23
  const bump = (x, a, b) => Math.exp(-((x - a) ** 2) / b)
  const curve = (x, t) =>
    0.55 +
    0.35 * t -
    0.2 * x -
    0.24 * bump(x, 0.78 + 0.39 * t, 0.029 + 0.016 * t) * Math.cos(t * 2.7) +
    0.107 * Math.sin(x * 6.9 - 1.47 + 3.8 * t) * Math.sin(2.3 * t + 0.36) -
    0.155 * bump(x, 0.055 + 0.43 * t, 0.035) * Math.cos(5 * t - 1) +
    0.027 * Math.sin(12 * x + 7 * t) -
    0.19 * bump(x, 0.91 - 0.57 * t, 0.04) * Math.sin(3.2 * t)
  const yAt = (x, t) => h * (0.5 + (curve(x, t) - 0.5) * (compact ? 1.35 : 1))
  const steps = Math.max(180, Math.floor(w / 2.5))
  const count = Math.min(172, Math.max(83, Math.round(h * 0.185)))
  for (let j = -18; j <= count; j++) {
    const t = j / count
    const highlight = Math.exp(-((t - 0.17) ** 2) / 0.018)
    const fade = Math.max(0, 1 - t)
    const grad = c.createLinearGradient(0, 0, w, 0)
    const strength =
      (t < 0 ? 0.07 + (0.14 * (18 + j)) / 18 : 0.26 + 0.51 * highlight + 0.21 * fade) *
      Math.min(1, fade * 1.65)
    grad.addColorStop(0, 'rgba(34,245,191,' + strength * 0.85 + ')')
    grad.addColorStop(0.37, 'rgba(97,255,210,' + strength * 0.77 + ')')
    grad.addColorStop(0.79, 'rgba(188,255,173,' + strength + ')')
    grad.addColorStop(1, 'rgba(41,235,137,' + strength * 0.7 + ')')
    c.beginPath()
    for (let n = 0; n <= steps; n++) {
      const x = n / steps
      c.lineTo(x * w, yAt(x, t))
    }
    c.strokeStyle = grad
    c.lineWidth = j % 10 === 0 ? 0.95 : 0.56
    c.stroke()
    c.lineTo(w, h)
    c.lineTo(0, h)
    c.closePath()
    c.fillStyle = t < 0 ? 'rgba(0,34,33,.006)' : 'rgba(0,21,22,.019)'
    c.fill()
    for (let n = 0; n <= steps; n++) {
      const x = n / steps
      if (rand() > 0.35 + 0.3 * highlight) continue
      c.fillStyle = 'rgba(175,255,218,' + rand() * 0.71 * strength + ')'
      const r = 0.35 + rand() * 0.96
      c.fillRect(x * w, yAt(x, t), r, r)
    }
  }
  for (const [x, t] of [
    [0.16, 0.19],
    [0.47, 0.37],
    [0.788, 0.052],
    [0.91, 0.47],
  ]) {
    const px = x * w,
      py = yAt(x, t)
    glow(px, py, 22, 'rgba(102,255,193,.66)')
    c.beginPath()
    c.arc(px, py, compact ? 2 : 3, 0, Math.PI * 2)
    c.fillStyle = '#ddfff1'
    c.fill()
    c.beginPath()
    c.arc(px, py, compact ? 5 : 8, 0, Math.PI * 2)
    c.strokeStyle = '#b5ffdd88'
    c.lineWidth = 0.8
    c.stroke()
  }
}
new ResizeObserver(draw).observe(surface)
