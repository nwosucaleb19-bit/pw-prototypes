import CheckGroup from '../assets/check-group.svg'

type Props = {
  /** Naira amounts, three to a row. */
  presets: number[]
  /** The preset that's on, if any. */
  selected: number | null
  onPick: (amount: number) => void
  /**
   * compact: the transfer screen's 33px pills, 13px apart.
   * large: the savings top up's 50px pills, 6px apart (Figma 36879:23357).
   */
  size?: 'compact' | 'large'
  className?: string
}

const SIZES = {
  compact: {
    grid: 'gap-[13px]',
    pill: 'h-[33px] font-bold text-[#464646]',
    idle: 'border-[#9797974D] bg-white hover:border-parkway-tangerine01/60',
  },
  // The top up's (Figma 36879:23167): a borderless #F4F4F4 fill with
  // semibold black text until picked; the stroke and check mark the pick.
  large: {
    grid: 'gap-1.5',
    pill: 'h-[50px] font-semibold text-black',
    idle: 'border-transparent bg-[#F4F4F4] hover:border-parkway-tangerine01/40',
  },
}

/**
 * The amount pills from the transfer screen: white, hairline-bordered, with
 * the corner check on the one that's picked. Every quick-amount row uses these,
 * at the height its design gives.
 */
export default function AmountPresets({ presets, selected, onPick, size = 'compact', className = '' }: Props) {
  const s = SIZES[size]
  return (
    <div className={`w-full grid grid-cols-3 ${s.grid} ${className}`}>
      {presets.map((p) => {
        const on = selected === p
        return (
          <button
            key={p}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(p)}
            className={`relative ${s.pill} rounded-[10px] border font-manrope text-[12px] tracking-[-0.12px] overflow-hidden transition-all active:scale-[0.97] ${
              on ? 'border-parkway-tangerine01/40 bg-[#F9956B]/10' : s.idle
            }`}
          >
            ₦{p.toLocaleString('en-NG')}
            <ChipCheck on={on} />
          </button>
        )
      })}
    </div>
  )
}

/** The tangerine corner with a check that pops in on a picked chip. */
export function ChipCheck({ on }: { on: boolean }) {
  return (
    <img
      src={CheckGroup}
      alt=""
      aria-hidden
      className="pointer-events-none absolute top-0 right-0 h-[20.8px] w-[28.5px]"
      style={{
        opacity: on ? 1 : 0,
        transform: on ? 'scale(1)' : 'scale(0.4)',
        transformOrigin: 'top right',
        transition: on
          ? 'opacity 160ms ease, transform 320ms var(--ease-pop)'
          : 'opacity 140ms ease, transform 200ms var(--ease-arrive)',
      }}
    />
  )
}
