import type { ReactNode } from 'react'

type Props = {
  visible: boolean
  /** Soften scanlines when a window is focused */
  focused?: boolean
  /** Flat UI mode (no heavy CRT chrome padding) */
  flat?: boolean
  children: ReactNode
}

/** Modern aluminum monitor chrome wrapping the Win98 desktop. */
export function CrtFrame({ visible, focused = false, flat = false, children }: Props) {
  if (!visible) return null

  if (flat) {
    return (
      <div className="crt-frame crt-frame--flat" role="dialog" aria-label="Desktop">
        <div className="crt-flat-screen">
          <div className="crt-content">{children}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="crt-frame crt-frame--modern" role="dialog" aria-label="Computer monitor">
      <div className="crt-bezel crt-bezel--modern">
        <div className={`crt-screen crt-screen--win98 crt-screen--modern ${focused ? 'crt-screen--focused' : ''}`}>
          <div className="crt-phosphor">
            <div className="crt-warp crt-warp--flat">
              <div className="crt-content">{children}</div>
            </div>
            <div className="crt-bloom crt-bloom--lcd" aria-hidden />
            <div className={`crt-scanlines crt-scanlines--soft crt-scanlines--lcd ${focused ? 'is-eased' : ''}`} />
            <div className="crt-glare" aria-hidden />
            <div className="crt-vignette crt-vignette--lcd" />
          </div>
        </div>
        <div className="crt-chin crt-chin--modern">
          <span className="crt-brand-modern">Computer?</span>
          <span className="crt-led crt-led--modern" />
        </div>
      </div>
    </div>
  )
}
