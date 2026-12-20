import { useEffect, useRef } from 'react'
import { DeskScene } from './scene/DeskScene'
import { usePlayerMachine } from './experience/usePlayerMachine'
import { useStereoDeck } from './audio/useStereoDeck'
import { useSfx } from './audio/useSfx'
import { useAmbience } from './audio/useAmbience'
import { StudioDesktop } from './ui/StudioDesktop'
import { CrtFrame } from './ui/CrtFrame'
import { HudHint } from './ui/HudHint'
import { DayCycleSlider } from './ui/DayCycleSlider'
import { QUALITY } from './scene/quality'

export default function App() {
  const flat = QUALITY.flatUi
  const embedded = window.frameElement?.id === 'project-frame'
  const machine = usePlayerMachine({ startAtComputer: flat })
  const {
    phase,
    bootStage,
    openApps,
    minimized,
    focus,
    timeOfDay,
    busy,
    setBusy,
    useComputer: startComputer,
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
  } = machine
  const stereo = useStereoDeck()
  const sfx = useSfx()
  const ambience = useAmbience()
  const onMonitor = phase === 'computer'
  const musicStarted = useRef(false)

  useEffect(() => {
    if (phase === 'desk' || (phase === 'computer' && bootStage === 'desktop')) {
      ambience.startAmbience(timeOfDay)
    } else {
      ambience.stopAmbience()
    }
  }, [phase, bootStage, ambience, timeOfDay])

  useEffect(() => {
    if (phase === 'desk' || (phase === 'computer' && bootStage === 'desktop')) {
      ambience.setAmbienceMood(timeOfDay)
    }
  }, [timeOfDay, phase, bootStage, ambience])

  useEffect(() => {
    // Quiet mechanical settle — StudioDesktop already plays soft POST/startup tones
    if (phase === 'computer' && bootStage === 'post') {
      sfx.seat()
    }
  }, [phase, bootStage, sfx])

  const unlockAudio = () => {
    ambience.startAmbience(timeOfDay)
    // Soft autoplay once after a user gesture; Pause stays respected after that
    if (!musicStarted.current && stereo.tracks.length) {
      musicStarted.current = true
      if (!stereo.playing) stereo.togglePlay()
    }
  }

  const enterComputer = () => {
    unlockAudio()
    sfx.seat()
    startComputer()
  }

  const leave = () => {
    sfx.click()
    leaveComputer()
  }

  return (
    <div
      className={`app ${embedded ? 'app--embedded' : ''} ${onMonitor ? 'app--monitor' : ''} ${flat ? 'app--flat' : ''} app--phase-${phase} ${busy ? 'app--busy' : ''}`}
    >
      {!flat && (
        <div className={`stage ${onMonitor ? 'stage--behind-crt' : ''}`}>
          <DeskScene
            phase={phase}
            timeOfDay={timeOfDay}
            audioLevel={stereo.level}
            onUseComputer={enterComputer}
          />
        </div>
      )}
      {!flat && <div className="film-grade" aria-hidden />}
      {!flat && <div className="film-grain" aria-hidden />}

      {!flat && <HudHint visible={phase === 'desk'} onInsert={enterComputer} />}

      {/* Inside the viewer, the monitor's Music app keeps shortcuts clear. */}
      {!flat && !(embedded && onMonitor) && (
        <DayCycleSlider
          value={timeOfDay}
          onChange={setTimeOfDay}
          onInteract={unlockAudio}
          stereo={stereo}
          musicOnly={onMonitor}
        />
      )}

      <CrtFrame visible={onMonitor} focused={!!focus} flat={flat}>
        <div className="monitor-ui monitor-ui--studio">
          <StudioDesktop
            bootStage={bootStage === 'idle' ? 'desktop' : bootStage}
            openApps={openApps}
            minimized={minimized}
            focus={focus}
            timeOfDay={timeOfDay}
            busy={busy}
            onAdvanceBoot={advanceBoot}
            onFinishBoot={finishBoot}
            onOpen={open}
            onCloseApp={closeApp}
            onMinimize={minimizeApp}
            onRestore={restoreApp}
            onFocus={focusApp}
            onLeave={flat ? () => undefined : leave}
            onToggleTime={toggleTimeOfDay}
            onBusy={setBusy}
            stereo={stereo}
            sfx={sfx}
          />
        </div>
      </CrtFrame>
    </div>
  )
}
