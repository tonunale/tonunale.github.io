import { useCallback, useEffect, useRef, useState } from 'react'
import { codedToPlaylist } from '../data/desktopContent'

export type Track = {
  id: string
  name: string
  url: string
  artist?: string
  note?: string
}

/**
 * Local MP3 deck + cheap FFT level for speaker woofer pulse.
 */
export function useStereoDeck() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const levelRef = useRef(0)
  const [level, setLevel] = useState(0)
  const [tracks, setTracks] = useState<Track[]>([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  /** Soft room level — speakers in the background, not a club. */
  const [volume, setVolume] = useState(0.22)
  const urlsRef = useRef<string[]>([])
  const wiredRef = useRef(false)

  const ensureAnalyser = useCallback(() => {
    const audio = audioRef.current
    if (!audio || wiredRef.current) return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const source = ctx.createMediaElementSource(audio)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.82
    source.connect(analyser)
    analyser.connect(ctx.destination)
    ctxRef.current = ctx
    analyserRef.current = analyser
    dataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
    wiredRef.current = true
  }, [])

  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'auto'
    audio.crossOrigin = 'anonymous'
    audio.volume = volume
    audioRef.current = audio

    const onEnded = () => {
      setIndex((i) => (i + 1) % Math.max(1, tracks.length || 1))
    }
    audio.addEventListener('ended', onEnded)

    // Seed "Songs I Coded To" from public/music MP3s
    const bundled: Track[] = codedToPlaylist.map((t) => ({
      id: t.id,
      name: t.title,
      artist: t.artist,
      note: t.note,
      url: `/music/${encodeURIComponent(t.file)}`,
    }))
    setTracks(bundled)

    return () => {
      audio.pause()
      audio.removeEventListener('ended', onEnded)
      audioRef.current = null
      void ctxRef.current?.close()
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u))
      urlsRef.current = []
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !tracks.length) return
    const track = tracks[index]
    if (!track) return
    if (audio.src !== track.url) {
      audio.src = track.url
      audio.load()
    }
    if (playing) {
      ensureAnalyser()
      void ctxRef.current?.resume()
      void audio.play().catch(() => setPlaying(false))
    } else {
      audio.pause()
    }
  }, [tracks, index, playing, ensureAnalyser])

  // Sample analyser → smoothed level (0..1)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const analyser = analyserRef.current
      const data = dataRef.current
      if (analyser && data && playing) {
        analyser.getByteFrequencyData(data)
        let sum = 0
        const n = Math.min(24, data.length)
        for (let i = 0; i < n; i++) sum += data[i]
        const next = Math.min(1, (sum / n / 255) * 1.6)
        levelRef.current = levelRef.current * 0.72 + next * 0.28
        setLevel(levelRef.current)
      } else if (levelRef.current > 0.01) {
        levelRef.current *= 0.9
        setLevel(levelRef.current)
      } else if (levelRef.current !== 0) {
        levelRef.current = 0
        setLevel(0)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const list = Array.from(files).filter(
        (f) => f.type.startsWith('audio/') || /\.mp3$/i.test(f.name),
      )
      if (!list.length) return
      const next: Track[] = list.map((f) => {
        const url = URL.createObjectURL(f)
        urlsRef.current.push(url)
        return { id: `${f.name}-${url}`, name: f.name.replace(/\.[^.]+$/, ''), url }
      })
      setTracks((prev) => [...prev, ...next])
      setIndex((i) => (tracks.length === 0 ? 0 : i))
      setPlaying(true)
    },
    [tracks.length],
  )

  const setVolume01 = useCallback((v: number) => {
    setVolume(Math.min(1, Math.max(0, v)))
  }, [])

  const nextTrack = useCallback(() => {
    if (!tracks.length) return
    setIndex((i) => (i + 1) % tracks.length)
    setPlaying(true)
  }, [tracks.length])

  const prevTrack = useCallback(() => {
    if (!tracks.length) return
    setIndex((i) => (i - 1 + tracks.length) % tracks.length)
    setPlaying(true)
  }, [tracks.length])

  const goToTrack = useCallback(
    (i: number) => {
      if (!tracks.length) return
      setIndex(Math.min(tracks.length - 1, Math.max(0, i)))
      setPlaying(true)
    },
    [tracks.length],
  )

  const togglePlay = useCallback(() => {
    if (!tracks.length) return
    setPlaying((p) => !p)
  }, [tracks.length])

  const current = tracks[index] ?? null

  return {
    tracks,
    current,
    index,
    playing,
    volume,
    level,
    levelRef,
    addFiles,
    setVolume01,
    nextTrack,
    prevTrack,
    goToTrack,
    togglePlay,
  }
}

export type StereoDeck = ReturnType<typeof useStereoDeck>
