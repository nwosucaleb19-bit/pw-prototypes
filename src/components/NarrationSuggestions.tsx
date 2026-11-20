import { useEffect, useMemo, useRef, useState } from 'react'
import Collapse from './motion/Collapse'
import { matchNarrations, type NarrationMatch } from '../data/narrations'

type Props = {
  /** What's in the description field. */
  value: string
  /** The narration last picked from a pill; the row tucks away until the text changes. */
  picked: string | null
  onPick: (narration: string) => void
  className?: string
}

/**
 * Pills under the transfer description (Figma 37063:39299). Hidden until the
 * user types; then the narrations that match slide in, the typed part in
 * bold, in one row that scrolls sideways.
 */
export default function NarrationSuggestions({ value, picked, onPick, className = '' }: Props) {
  const matches = useMemo(() => matchNarrations(value), [value])
  const open = matches.length > 0 && value !== picked

  // Keep the last list on screen while the row closes, so it fades out whole.
  const [shown, setShown] = useState<NarrationMatch[]>([])
  useEffect(() => {
    if (open) setShown(matches)
  }, [open, matches])

  // A new query starts the row from its first, best match.
  const rowRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    rowRef.current?.scrollTo({ left: 0 })
  }, [value])

  const list = open ? matches : shown

  return (
    <Collapse open={open} duration={260} className={className}>
      <div
        ref={rowRef}
        className="flex gap-[13px] overflow-x-auto hide-scrollbar px-4 pt-2 overscroll-x-contain"
        role="group"
        aria-label="Suggested descriptions"
      >
        {list.map((m, i) => (
          <button
            key={m.narration}
            type="button"
            // Keep focus (and the keyboard) in the field while a pill is tapped.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(m.narration)}
            className="shrink-0 h-[33px] px-3 rounded-[10px] border-[0.825px] border-[rgba(151,151,151,0.2)] bg-white font-manrope text-[11.55px] leading-normal tracking-[-0.1155px] text-[#464646] whitespace-nowrap active:scale-[0.96] active:bg-parkway-tangerine06 transition-[transform,background-color] duration-150 animate-soft-in"
            style={{ animationDelay: `${Math.min(i, 6) * 30}ms` }}
          >
            <span className="font-normal">{m.narration.slice(0, m.start)}</span>
            <span className="font-bold">{m.narration.slice(m.start, m.end)}</span>
            <span className="font-normal">{m.narration.slice(m.end)}</span>
          </button>
        ))}
      </div>
    </Collapse>
  )
}
