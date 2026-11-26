import { useEffect } from 'react'
import AlertFill from '../../assets/figma/savings/move/alert-fill.svg'

type Props = {
  /** Shown while set; a new `id` replays it. */
  alert: { text: string; id: number } | null
  onDone: () => void
  /** How long it stays, in ms. */
  duration?: number
}

/**
 * The dark warning that drops in at the top of the screen, over any sheet
 * (Figma 36975:17495, "You cannot send from a pot that is empty").
 */
export default function TopAlert({ alert, onDone, duration = 2600 }: Props) {
  useEffect(() => {
    if (!alert) return
    const t = window.setTimeout(onDone, duration)
    return () => window.clearTimeout(t)
  }, [alert, duration, onDone])

  if (!alert) return null
  return (
    <div key={alert.id} role="alert" className="pointer-events-none absolute inset-x-4 top-3 z-[60] top-alert-in">
      <div className="flex items-start gap-3 rounded-[12px] bg-parkway-grey01 px-4 py-5 shadow-[0_16px_10px_rgba(0,0,0,0.2)]">
        <img src={AlertFill} alt="" className="size-6 shrink-0" />
        <p className="font-manrope font-normal text-[14px] leading-normal text-white">{alert.text}</p>
      </div>
    </div>
  )
}
