/** Runtime quality tier for low-end / mobile machines. */

export type Quality = {
  dpr: [number, number]
  shadows: boolean
  shadowMap: number
  antialias: boolean
  contactShadows: boolean
  treeDetail: 'low' | 'high'
  keyInstances: boolean
  /** Skip WebGL desk; use flat Win98 only */
  flatUi: boolean
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'))
  } catch {
    return false
  }
}

function detect(): Quality {
  if (typeof navigator === 'undefined') {
    return {
      dpr: [1, 1.5],
      shadows: true,
      shadowMap: 1024,
      antialias: true,
      contactShadows: true,
      treeDetail: 'high',
      keyInstances: true,
      flatUi: false,
    }
  }

  const cores = navigator.hardwareConcurrency || 4
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4
  const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
  const narrow = typeof window !== 'undefined' && window.innerWidth < 720
  const noGl = typeof document !== 'undefined' && !hasWebGL()
  // Prefer the 3D room whenever WebGL works; flat UI only for phones / no-GL.
  const flatUi = mobile || noGl || (narrow && cores <= 2)
  const low = flatUi || cores <= 4 || mem <= 4 || narrow

  if (low) {
    return {
      dpr: [1, 1.25],
      shadows: false,
      shadowMap: 512,
      antialias: false,
      contactShadows: !flatUi,
      treeDetail: 'low',
      keyInstances: true,
      flatUi,
    }
  }

  return {
    dpr: [1, 1.5],
    shadows: true,
    shadowMap: 1024,
    antialias: true,
    contactShadows: true,
    treeDetail: 'high',
    keyInstances: true,
    flatUi: false,
  }
}

export const QUALITY = detect()
