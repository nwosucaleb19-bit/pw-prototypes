import SuccessMark from '../../components/SuccessMark'
import { naira } from '../../components/savings/SavingsUI'
import TrendUp from '../../assets/figma/savings/trend-up.svg'

type Props = {
  amount: number
  onDone: () => void
}

/** Top Up Successful (Figma 36879:23903). */
export default function SavingsTopUpSuccess({ amount, onDone }: Props) {
  return (
    <div className="relative h-full w-full bg-parkway-grey06 flex flex-col items-center px-5">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 pb-[120px]">
        <SuccessMark size={76} halo />
        <div className="flex flex-col items-center gap-[9px] rise-in" style={{ ['--d' as string]: '320ms' }}>
          <p className="font-manrope font-medium text-[14px] leading-normal tracking-[-0.28px] text-[#868686]">Top Up Successful</p>
          <p className="flex items-center gap-2">
            <span className="font-manrope font-bold text-[16px] leading-[22px] tracking-[-0.8px] text-parkway-grey02">₦</span>
            <span className="font-display font-bold text-[28px] leading-normal tracking-[-0.56px] text-[#1E1E1E] tabular-nums">{naira(amount)}</span>
          </p>
        </div>
        <div
          className="flex items-center gap-1.5 rounded-[14px] bg-[#E9FAE5] px-[14px] py-1 rise-in"
          style={{ ['--d' as string]: '420ms' }}
        >
          <img src={TrendUp} alt="" className="size-[14px]" />
          <p className="font-manrope font-semibold text-[12px] leading-[22px] tracking-[-0.24px] text-[#44AC21] whitespace-nowrap">
            Top Up starts earning <span className="font-bold">after 24 hours</span>
          </p>
        </div>
      </div>
      <div className="w-full shrink-0 pb-6 rise-in" style={{ ['--d' as string]: '520ms' }}>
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
