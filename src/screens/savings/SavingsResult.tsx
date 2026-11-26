import type { ReactNode } from 'react'
import OutcomeMark from '../../components/OutcomeMark'
import { naira } from '../../components/savings/SavingsUI'

type Props = {
  ok: boolean
  /** "Goal Created", "Move Failed"… */
  title: string
  /** Without one, the title stands alone, large (Figma 37042:37720). */
  amount?: number
  /** The line under the amount, if any. */
  children?: ReactNode
  onDone: () => void
}

/**
 * The savings result page: the green or red mark, a title, the amount and a
 * line about it, then Done (Figma 37063:41202 / 37209:25001 for goals,
 * 36907:26367 / 37042:35824 for moves).
 */
export default function SavingsResult({ ok, title, amount, children, onDone }: Props) {
  return (
    <div className="relative h-full w-full bg-parkway-grey06 flex flex-col items-center px-5">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 pb-[120px]">
        <OutcomeMark outcome={ok ? 'success' : 'failed'} />
        <div className="flex w-[258px] max-w-full flex-col items-center gap-[9px] text-center rise-in" style={{ ['--d' as string]: '320ms' }}>
          {amount === undefined ? (
            <p className="font-display font-bold text-[24px] leading-normal tracking-[-0.48px] text-[#1E1E1E]">{title}</p>
          ) : (
            <>
              <p className="font-manrope font-medium text-[14px] leading-normal tracking-[-0.28px] text-[#868686]">{title}</p>
              <p className="flex items-center gap-2">
                <span className="font-manrope font-bold text-[16px] leading-[22px] tracking-[-0.8px] text-parkway-grey02">₦</span>
                <span className="font-display font-bold text-[28px] leading-normal tracking-[-0.56px] text-[#1E1E1E] tabular-nums">{naira(amount)}</span>
              </p>
            </>
          )}
          {children}
        </div>
      </div>
      <div className="w-full shrink-0 pb-6 rise-in" style={{ ['--d' as string]: '440ms' }}>
        <button
          type="button"
          onClick={onDone}
          className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
        >
          Done
        </button>
      </div>
    </div>
  )
}
