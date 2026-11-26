import { useRef, useState } from 'react'
import BottomSheet from '../../components/BottomSheet'
import LoginHeaderArc from '../../components/LoginHeaderArc'
import HourglassIllustration from '../../components/savings/HourglassIllustration'
import { HowItWorks, SavingsPartners } from '../../components/savings/SavingsUI'
import { shake } from '../../onboarding/ui'
import BackArrow from '../../assets/figma/back-arrow.svg'
import ArrowRight from '../../assets/figma/savings/arrow-right-white.svg'
import TermsDocument from '../../assets/figma/savings/terms-document.svg'
import TermsWarning from '../../assets/figma/savings/terms-warning.svg'
import CaretLeft from '../../assets/figma/savings/caret-left-white.svg'
import CheckboxChecked from '../../assets/figma/savings/checkbox-checked.svg'

type Props = {
  onBack: () => void
  /** Terms accepted: on to the PIN that creates the savings wallet. */
  onAccept: () => void
}

/**
 * Mudarabah Savings intro (Figma 36874:19495) and its terms sheet
 * (36874:19718 unticked, 36874:19871 ticked).
 */
export default function SavingsIntro({ onBack, onAccept }: Props) {
  const [termsOpen, setTermsOpen] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const checkRef = useRef<HTMLButtonElement>(null)

  return (
    <div className="relative h-full w-full bg-white flex flex-col overflow-hidden">
      {/* Header: the arc and a back arrow, no bar */}
      <div className="pointer-events-none absolute left-0 right-0 top-[-44px] h-[110px] overflow-hidden">
        <LoginHeaderArc />
      </div>
      <button
        type="button"
        aria-label="Go back"
        onClick={onBack}
        className="absolute left-[10px] top-[17px] z-10 size-7 rounded-[2px] flex items-center justify-center active:scale-95 transition-transform"
      >
        <img src={BackArrow} alt="" className="size-5 rotate-90" />
      </button>

      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar">
        {/* The two big gaps are 50px when there's room, as in the design, and
            give way down to 28px so Get Started fits on shorter screens. */}
        <div className="min-h-full flex flex-col px-5 pt-[37px] pb-5">
            <div className="flex flex-col items-center">
              <div className="rise-in">
                <HourglassIllustration />
              </div>
              <h1
                className="font-display font-medium text-[24px] leading-normal text-parkway-grey01 text-center rise-in"
                style={{ ['--d' as string]: '60ms' }}
              >
                Start Mudarabah Saving with purpose, the Sharia-compliant way
              </h1>
            </div>

            <div className="flex-1 min-h-[28px] max-h-[50px]" />

            <section className="flex flex-col gap-5">
              <p className="font-manrope font-normal text-[12px] leading-normal tracking-[-0.12px] text-parkway-grey09">HOW IT WORKS</p>
              <HowItWorks />
            </section>

            <div className="flex-1 min-h-[28px] max-h-[50px]" />

            <button
              type="button"
              onClick={() => setTermsOpen(true)}
              className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 flex items-center justify-center gap-2.5 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform rise-in"
              style={{ ['--d' as string]: '380ms' }}
            >
              Get Started
              <img src={ArrowRight} alt="" className="size-[18px]" />
            </button>
        </div>
      </div>

      {/* Partners stay in view under the scrolling content */}
      <div className="shrink-0 pb-[25px]">
        <SavingsPartners insured />
      </div>

      <BottomSheet
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        height="calc(100% - 66px)"
        maxHeight="calc(100% - 66px)"
        background="#FBFBFB"
        showGrabber={false}
        padding="p-0"
      >
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-t-[20px]">
          {/* Orange head: Go Back, and the document with its warning badge */}
          <div className="relative h-[156px] shrink-0 bg-parkway-tangerine01">
            <button
              type="button"
              onClick={() => setTermsOpen(false)}
              className="absolute left-[19px] top-[22px] flex items-center gap-0.5 active:opacity-70"
            >
              <img src={CaretLeft} alt="" className="size-[18px]" />
              <span className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.14px] text-white">Go Back</span>
            </button>
            <img
              src={TermsDocument}
              alt=""
              className="absolute left-1/2 top-1/2 size-[60px] -translate-x-1/2 -translate-y-1/2"
            />
            <img src={TermsWarning} alt="" className="absolute left-[calc(50%+3.5px)] top-[79px] size-8 rounded-full" />
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar px-8 pt-10 pb-4">
            <div className="flex flex-col gap-6">
              <h2 className="font-manrope font-bold text-[18px] leading-[1.4] tracking-[-0.18px] uppercase text-black">
                Mudaraba Savings Terms and Mudarabah disclosure v1.0
              </h2>
              <div className="font-manrope font-medium text-[13px] leading-[1.4] tracking-[-0.13px] text-black flex flex-col gap-[18px]">
                <p>[Dummy paragraph — full terms text pending.]</p>
                <p>This area will contain the Mudarabah disclosure and the approved terms for Mudaraba Savings.</p>
                <p>[Placeholder paragraph 1 — legal text to be supplied.]</p>
                <p>[Placeholder paragraph 2 — legal text to be supplied.]</p>
                <p>[Placeholder paragraph 3 — legal text to be supplied.]</p>
                <p>[End of placeholder terms]</p>
              </div>
              <button
                ref={checkRef}
                type="button"
                role="checkbox"
                aria-checked={agreed}
                onClick={() => setAgreed((a) => !a)}
                className="flex items-start gap-2 text-left"
              >
                <span className="relative size-5 shrink-0">
                  {/* Unticked box */}
                  <span
                    className="absolute inset-0 transition-opacity duration-150"
                    style={{ opacity: agreed ? 0 : 1 }}
                  >
                    <span className="absolute inset-[10%] rounded-[4px] bg-[#E2E4E9]" />
                    <span className="absolute inset-[17.5%] rounded-[2.6px] bg-white shadow-[0_2px_2px_rgba(27,28,29,0.12)]" />
                  </span>
                  <img
                    src={CheckboxChecked}
                    alt=""
                    className="absolute inset-0 size-5"
                    style={{
                      opacity: agreed ? 1 : 0,
                      transform: agreed ? 'scale(1)' : 'scale(0.6)',
                      transition: 'opacity 150ms ease, transform 260ms var(--ease-pop)',
                    }}
                  />
                </span>
                <span className="font-manrope font-normal text-[12px] leading-5 tracking-[-0.072px] text-[#0A0D14]">
                  I have read and agree to the Mudaraba Savings Terms
                </span>
              </button>
            </div>
          </div>

          <div className="shrink-0 px-5 pt-3 pb-[38px]">
            <button
              type="button"
              aria-disabled={!agreed}
              onClick={() => (agreed ? onAccept() : shake(checkRef.current))}
              className="h-12 w-full rounded-[8px] font-manrope font-semibold text-[14px] leading-[1.8] transition-colors duration-200 active:scale-[0.98]"
              style={{ background: agreed ? '#F9956B' : '#EFEFEF', color: agreed ? '#FFFFFF' : '#B2B2B2' }}
            >
              Start Saving
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  )
}
