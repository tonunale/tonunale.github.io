import { useCallback, useEffect, useRef } from 'react'
import type { TimeOfDay } from '../experience/usePlayerMachine'

function createCtx() {
  const C =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  return new C()
}

function chirp(ctx: BaseAudioContext, master: GainNode, kind: 'bird' | 'cricket') {
  const t0 = ctx.currentTime
  if (kind === 'bird') {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 2400 + Math.random() * 1800
    f.Q.value = 6
    osc.type = 'sine'
    const base = 1800 + Math.random() * 1400
    osc.frequency.setValueAtTime(base, t0)
    osc.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.5), t0 + 0.06)
    osc.frequency.exponentialRampToValueAtTime(base * 0.85, t0 + 0.12)
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(0.022 + Math.random() * 0.016, t0 + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14)
    osc.connect(f)
    f.connect(g)
    g.connect(master)
    osc.start(t0)
    osc.stop(t0 + 0.16)
    if (Math.random() > 0.55) {
      const osc2 = ctx.createOscillator()
      const g2 = ctx.createGain()
      osc2.type = 'triangle'
      const b2 = base * 1.08
      const t1 = t0 + 0.16
      osc2.frequency.setValueAtTime(b2, t1)
      osc2.frequency.exponentialRampToValueAtTime(b2 * 1.35, t1 + 0.05)
      g2.gain.setValueAtTime(0.0001, t1)
      g2.gain.exponentialRampToValueAtTime(0.016, t1 + 0.008)
      g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.1)
      osc2.connect(g2)
      g2.connect(master)
      osc2.start(t1)
      osc2.stop(t1 + 0.12)
    }
  } else {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'square'
    const base = 4200 + Math.random() * 900
    osc.frequency.value = base
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(0.01, t0 + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04)
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = base
    f.Q.value = 12
    osc.connect(f)
    f.connect(g)
    g.connect(master)
    osc.start(t0)
    osc.stop(t0 + 0.05)
  }
}

type AmbienceHandles = {
  master: GainNode
  birdTimer: number | null
  mood: TimeOfDay
}

/** Birds + night crickets only — no wind/rain beds (music fills the room). */
export function useAmbience() {
  const ctxRef = useRef<AudioContext | null>(null)
  const ambRef = useRef<AmbienceHandles | null>(null)

  const ensure = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = createCtx()
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume()
    return ctxRef.current
  }, [])

  const clearBirdTimer = useCallback(() => {
    const a = ambRef.current
    if (a?.birdTimer != null) {
      window.clearTimeout(a.birdTimer)
      a.birdTimer = null
    }
  }, [])

  const scheduleCritters = useCallback(() => {
    const a = ambRef.current
    if (!a) return
    clearBirdTimer()
    const ctx = a.master.context

    const tick = () => {
      const cur = ambRef.current
      if (!cur) return
      const mood = cur.mood
      if (mood === 'night') {
        if (Math.random() > 0.2) chirp(ctx, cur.master, 'cricket')
        if (Math.random() > 0.88) chirp(ctx, cur.master, 'bird')
        cur.birdTimer = window.setTimeout(tick, 380 + Math.random() * 850)
      } else if (mood === 'afternoon') {
        if (Math.random() > 0.35) chirp(ctx, cur.master, 'bird')
        cur.birdTimer = window.setTimeout(tick, 1300 + Math.random() * 2800)
      } else {
        if (Math.random() > 0.15) chirp(ctx, cur.master, 'bird')
        if (Math.random() > 0.7) chirp(ctx, cur.master, 'bird')
        cur.birdTimer = window.setTimeout(tick, 700 + Math.random() * 1800)
      }
    }
    a.birdTimer = window.setTimeout(tick, 700)
  }, [clearBirdTimer])

  const applyMood = useCallback(
    (mood: TimeOfDay) => {
      const a = ambRef.current
      if (!a) return
      a.mood = mood
      scheduleCritters()
    },
    [scheduleCritters],
  )

  const stop = useCallback(() => {
    clearBirdTimer()
    const a = ambRef.current
    if (!a) return
    try {
      a.master.gain.exponentialRampToValueAtTime(0.0001, a.master.context.currentTime + 0.4)
    } catch {
      /* noop */
    }
    ambRef.current = null
  }, [clearBirdTimer])

  const start = useCallback(
    (mood: TimeOfDay = 'day') => {
      if (ambRef.current) {
        applyMood(mood)
        return
      }
      const ctx = ensure()
      const master = ctx.createGain()
      master.gain.value = 0.0001
      master.connect(ctx.destination)
      master.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 0.8)
      ambRef.current = { master, birdTimer: null, mood }
      applyMood(mood)
    },
    [ensure, applyMood],
  )

  useEffect(() => () => stop(), [stop])

  return {
    startAmbience: start,
    stopAmbience: stop,
    setAmbienceMood: applyMood,
  }
}
