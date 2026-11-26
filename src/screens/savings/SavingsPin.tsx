import { useState } from 'react'
import BottomSheet from '../../components/BottomSheet'
import CreatedMark from '../../components/CreatedMark'
import PinEntry from '../PinEntry'

type Props = {
  onBack: () => void
  /** The wallet exists; the user taps through to its dashboard. */
  onDone: () => void
}

/**
 * The transaction PIN that creates the savings wallet (Figma 36874:20174),
 * then "You're all Set!" over it (36874:20257). Same prototype PINs as a
 * transfer: 0000 (or 1111 / 2222) goes through.
 */
export default function SavingsPin({ onBack, onDone }: Props) {
  const [created, setCreated] = useState(false)

  return (
    <div className="relative h-full w-full">
      <PinEntry title="" onBack={onBack} onSuccess={() => setCreated(true)} />

      <BottomSheet open={created} onClose={() => {}} dismissOnBackdrop={false} showGrabber={false} padding="px-5 pt-5 pb-10">
        <div className="flex flex-col items-center gap-4">
          <div className="flex w-full flex-col items-center gap-1.5 pb-4">
            <CreatedMark />
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="font-manrope font-bold text-[18px] leading-normal tracking-[-0.54px] text-[#1F2937]">You’re all Set!</p>
              <p className="font-manrope font-medium text-[13px] leading-[1.4] tracking-[-0.13px] text-parkway-grey09">
                Your savings wallet has been created successfully!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDone}
            className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
          >
            Go to Savings Dashboard
          </button>
        </div>
      </BottomSheet>
    </div>
  )
}
