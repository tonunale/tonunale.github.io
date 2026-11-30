import { useCallback, useEffect, useRef } from 'react'

function createCtx() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  return new AudioCtx()
}

/** Lightweight synthesized SFX — ASMR-quiet OS / room sounds, no external files. */
export function useSfx() {
  const ctxRef = useRef<AudioContext | null>(null)
  const roomRef = useRef<{ osc: OscillatorNode; gain: GainNode } | null>(null)

  const ensure = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = createCtx()
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume()
    return ctxRef.current
  }, [])

  const tone = useCallback(
    (freq: number, duration: number, type: OscillatorType, gain = 0.08, delay = 0) => {
      const ctx = ensure()
      const t0 = ctx.currentTime + delay
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, t0)
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + duration + 0.02)
    },
    [ensure],
  )

  const noiseBurst = useCallback(
    (duration: number, gain = 0.04, freq = 1800) => {
      const ctx = ensure()
      const bufferSize = Math.floor(ctx.sampleRate * duration)
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
      }
      const src = ctx.createBufferSource()
      const g = ctx.createGain()
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = freq
      filter.Q.value = 0.7
      src.buffer = buffer
      g.gain.value = gain
      src.connect(filter)
      filter.connect(g)
      g.connect(ctx.destination)
      src.start()
    },
    [ensure],
  )

  const stopRoom = useCallback(() => {
    const room = roomRef.current
    if (!room) return
    try {
      room.gain.gain.exponentialRampToValueAtTime(0.0001, room.gain.context.currentTime + 0.4)
      room.osc.stop(room.gain.context.currentTime + 0.5)
    } catch {
      /* already stopped */
    }
    roomRef.current = null
  }, [])

  useEffect(() => () => stopRoom(), [stopRoom])

  return {
    lid: useCallback(() => {
      tone(220, 0.08, 'triangle', 0.045)
      tone(140, 0.12, 'sine', 0.03, 0.05)
      noiseBurst(0.055, 0.022, 1600)
    }, [tone, noiseBurst]),

    seat: useCallback(() => {
      tone(90, 0.1, 'sine', 0.04)
      noiseBurst(0.05, 0.02, 400)
    }, [tone, noiseBurst]),

    /** Quiet CRT/PC POST blip — soft sine, no square wave */
    postBeep: useCallback(() => {
      tone(660, 0.07, 'sine', 0.014)
      tone(880, 0.05, 'sine', 0.008, 0.05)
    }, [tone]),

    /** Soft distant startup chime */
    startup: useCallback(() => {
      tone(392, 0.4, 'sine', 0.012)
      tone(523.25, 0.45, 'sine', 0.014, 0.14)
      tone(659.25, 0.55, 'sine', 0.011, 0.3)
      tone(783.99, 0.65, 'sine', 0.008, 0.48)
    }, [tone]),

    /** Optical mouse click — short plastic tick */
    click: useCallback(() => {
      const ctx = ensure()
      const t0 = ctx.currentTime
      // body thud (housing)
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 900
      f.Q.value = 4
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(180, t0)
      osc.frequency.exponentialRampToValueAtTime(60, t0 + 0.04)
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055)
      osc.connect(f)
      f.connect(g)
      g.connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + 0.07)
      // micro switch snap
      noiseBurst(0.012, 0.045, 2800)
      tone(2200, 0.012, 'square', 0.012, 0.002)
    }, [ensure, tone, noiseBurst]),

    /** Soft window open / focus */
    windowOpen: useCallback(() => {
      tone(520, 0.05, 'triangle', 0.022)
      tone(780, 0.06, 'sine', 0.016, 0.04)
    }, [tone]),

    windowClose: useCallback(() => {
      tone(480, 0.04, 'triangle', 0.018)
      tone(280, 0.06, 'sine', 0.014, 0.03)
    }, [tone]),

    minimize: useCallback(() => {
      tone(660, 0.04, 'sine', 0.016)
      tone(330, 0.07, 'sine', 0.012, 0.04)
    }, [tone]),

    beep: useCallback(() => {
      tone(880, 0.06, 'square', 0.035)
    }, [tone]),

    select: useCallback(() => {
      tone(660, 0.04, 'square', 0.028)
      tone(990, 0.06, 'square', 0.022, 0.045)
    }, [tone]),

    /** Very quiet room tone while seated at the desk / CRT */
    startRoomTone: useCallback(() => {
      if (roomRef.current) return
      const ctx = ensure()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 180
      osc.type = 'sine'
      osc.frequency.value = 58
      gain.gain.value = 0.0001
      osc.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      gain.gain.exponentialRampToValueAtTime(0.012, ctx.currentTime + 1.2)
      roomRef.current = { osc, gain }
    }, [ensure]),

    stopRoomTone: stopRoom,
  }
}

export type Sfx = ReturnType<typeof useSfx>
