import { useCallback, useState } from 'react'

export type Phase = 'desk' | 'computer'
export type AppId = 'profile' | 'music' | 'trash' | 'mail' | 'sites'
export type TimeOfDay = 'day' | 'afternoon' | 'night'
export type BootStage = 'idle' | 'post' | 'startup' | 'desktop'

/**
 * Seated at the desk → zoom into the Aura monitor as a modern Studio OS.
 */
export function usePlayerMachine(opts?: { startAtComputer?: boolean }) {
  const startComputer = !!opts?.startAtComputer
  const [phase, setPhase] = useState<Phase>(startComputer ? 'computer' : 'desk')
  const [bootStage, setBootStage] = useState<BootStage>(startComputer ? 'post' : 'idle')
  const [openApps, setOpenApps] = useState<AppId[]>([])
  const [minimized, setMinimized] = useState<AppId[]>([])
  const [focus, setFocus] = useState<AppId | null>(null)
  const [timeOfDay, setTimeOfDayState] = useState<TimeOfDay>('afternoon')
  const [busy, setBusy] = useState(false)

  const useComputer = useCallback(() => {
    if (phase !== 'desk') return
    setPhase('computer')
    setBootStage('post')
    setOpenApps([])
    setMinimized([])
    setFocus(null)
  }, [phase])

  const leaveComputer = useCallback(() => {
    setOpenApps([])
    setMinimized([])
    setFocus(null)
    setBootStage('idle')
    setBusy(false)
    setPhase('desk')
  }, [])

  const finishBoot = useCallback(() => {
    setBootStage('desktop')
  }, [])

  const advanceBoot = useCallback((stage: BootStage) => {
    setBootStage(stage)
  }, [])

  const open = useCallback((id: AppId) => {
    setOpenApps((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setMinimized((prev) => prev.filter((a) => a !== id))
    setFocus(id)
  }, [])

  const closeApp = useCallback((id?: AppId) => {
    const target = id ?? focus
    if (!target) return
    setOpenApps((prev) => prev.filter((a) => a !== target))
    setMinimized((prev) => prev.filter((a) => a !== target))
    setFocus((f) => (f === target ? null : f))
  }, [focus])

  const minimizeApp = useCallback((id: AppId) => {
    setMinimized((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setFocus((f) => (f === id ? null : f))
  }, [])

  const restoreApp = useCallback((id: AppId) => {
    setMinimized((prev) => prev.filter((a) => a !== id))
    setFocus(id)
  }, [])

  const focusApp = useCallback((id: AppId) => {
    setFocus(id)
    setMinimized((prev) => prev.filter((a) => a !== id))
  }, [])

  const toggleTimeOfDay = useCallback(() => {
    setTimeOfDayState((t) =>
      t === 'day' ? 'afternoon' : t === 'afternoon' ? 'night' : 'day',
    )
  }, [])

  const setTimeOfDay = useCallback((next: TimeOfDay) => {
    setTimeOfDayState(next)
  }, [])

  return {
    phase,
    bootStage,
    openApps,
    minimized,
    focus,
    timeOfDay,
    busy,
    setBusy,
    useComputer,
    leaveComputer,
    finishBoot,
    advanceBoot,
    open,
    closeApp,
    minimizeApp,
    restoreApp,
    focusApp,
    toggleTimeOfDay,
    setTimeOfDay,
  }
}
