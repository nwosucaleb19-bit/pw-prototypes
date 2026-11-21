import { useEffect, useState } from 'react'

/**
 * Phones get the app full screen, with no device frame, and use the phone's
 * own keyboard. Wider screens keep the frame. A phone held sideways counts
 * as a phone too.
 */
export const MOBILE_QUERY = '(max-width: 600px), (max-height: 500px) and (pointer: coarse)'

export function useIsMobile() {
  const get = () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  const [mobile, setMobile] = useState(get)
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    const onChange = () => setMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return mobile
}

type Viewport = { height: number; top: number; keyboardOpen: boolean }

/**
 * The part of the page the user can actually see. When the phone keyboard
 * opens, this shrinks, so the app can sit above the keyboard the way a
 * native app does instead of being covered by it.
 */
export function useVisualViewport(enabled: boolean): Viewport | null {
  const [vp, setVp] = useState<Viewport | null>(null)
  useEffect(() => {
    const vv = window.visualViewport
    if (!enabled || !vv) {
      setVp(null)
      return
    }
    const update = () =>
      setVp({ height: vv.height, top: vv.offsetTop, keyboardOpen: window.innerHeight - vv.height > 120 })
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [enabled])
  return vp
}
