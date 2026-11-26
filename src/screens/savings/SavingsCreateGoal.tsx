import { useRef, useState } from 'react'
import GoalConfirmSheet from '../../components/savings/GoalConfirmSheet'
import { GoalCategoryStep, GoalFormOverlays, GoalTargetStep, useGoalForm } from '../../components/savings/GoalForm'
import type { GoalPlan } from '../../components/savings/goal'
import CaretLeft from '../../assets/figma/savings/caret-left-black.svg'

type Props = {
  /** A plan coming back from the PIN: open on its target step, filled in. */
  initial?: GoalPlan | null
  onBack: () => void
  /** Confirmed: on to the PIN. */
  onConfirm: (plan: GoalPlan) => void
}

/**
 * Create a Goal (Figma 37042:38847 empty, 37063:39133 filled), then Set your
 * Target (37063:39209 empty, 37063:39531 filled, 37063:40675 with auto save),
 * its date pickers, the Enable Auto Save note (37209:22752) and the confirm
 * sheet. Two steps on one screen, the bar at the top tracking them. The form
 * itself is shared with the Move Money sheet's Create a Pot.
 */
export default function SavingsCreateGoal({ initial, onBack, onConfirm }: Props) {
  const form = useGoalForm(initial)
  const [step, setStep] = useState<1 | 2>(initial ? 2 : 1)
  // Which way the last step change went, for the slide.
  const [dir, setDir] = useState<'next' | 'back'>('next')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const canNext = step === 1 ? form.stepOneDone : form.stepTwoDone

  const goTo = (s: 1 | 2) => {
    setDir(s > step ? 'next' : 'back')
    setStep(s)
    scrollRef.current?.scrollTo({ top: 0 })
  }

  const next = () => {
    if (!canNext) return
    if (step === 1) goTo(2)
    else setConfirmOpen(true)
  }

  return (
    <div className="relative h-full w-full bg-parkway-grey06 flex flex-col overflow-hidden">
      {/* Header: back, title, and the two-step bar */}
      <header className="shrink-0 px-[18px] pb-2 pt-[26px]">
        <div className="relative flex h-6 items-center justify-center">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => (step === 2 ? goTo(1) : onBack())}
            className="absolute left-0 top-0 size-6 active:scale-90 transition-transform"
          >
            <img src={CaretLeft} alt="" className="size-6" />
          </button>
          <h1 key={step} className="font-display font-bold text-[18px] leading-normal tracking-[-0.18px] text-black whitespace-nowrap animate-soft-in">
            {step === 1 ? 'Create a Goal' : 'Set your Target'}
          </h1>
        </div>
        <div className="mt-7 flex gap-[5px] px-1.5" aria-label={`Step ${step} of 2`} role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step}>
          <span className="h-1 flex-1 rounded-[10px] bg-parkway-tangerine01" />
          <span className="relative h-1 flex-1 overflow-hidden rounded-[10px] bg-[#D9D9D9]">
            <span
              className="absolute inset-y-0 left-0 rounded-[10px] bg-parkway-tangerine01"
              style={{ width: step === 2 ? '100%' : '0%', transition: 'width 480ms var(--ease-arrive)' }}
            />
          </span>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar">
        <div key={step} className={dir === 'next' ? 'step-from-right' : 'step-from-left'}>
          {step === 1 ? (
            <div className="pb-6 pt-[27px]">
              <GoalCategoryStep form={form} />
            </div>
          ) : (
            <div className="px-[18px] pb-6 pt-[30px]">
              <GoalTargetStep form={form} />
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 px-[18px] pb-4 pt-2">
        <button
          type="button"
          aria-disabled={!canNext}
          onClick={next}
          className="h-14 w-full rounded-[8px] border-[0.74px] border-white/40 font-manrope font-semibold text-[14px] leading-none tracking-[-0.28px] transition-colors duration-200 active:scale-[0.98]"
          style={{ background: canNext ? '#F9956B' : '#EFEFEF', color: canNext ? '#FFFFFF' : '#B2B2B2' }}
        >
          Next
        </button>
      </div>

      <GoalFormOverlays form={form} />

      <GoalConfirmSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        plan={form.plan}
        onProceed={() => {
          if (!form.plan) return
          setConfirmOpen(false)
          onConfirm(form.plan)
        }}
      />
    </div>
  )
}
