import type { ReactNode } from 'react'
import BottomSheet from '../BottomSheet'
import { SavingsPartners, naira } from './SavingsUI'
import { type GoalPlan, categoryTitle, clockTime, isoDate, isoDateTime, longDate } from './goal'
import IconWarning from '../../assets/figma/icon-warning-circle.svg'
import InformationLine from '../../assets/figma/savings/information-line.svg'

type Props = {
  open: boolean
  onClose: () => void
  plan: GoalPlan | null
  onProceed: () => void
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="font-manrope font-medium text-[14px] text-[#727272] whitespace-nowrap">{label}</span>
      <span className="min-w-0 truncate text-right font-manrope font-bold text-[14px] text-parkway-grey01 tabular-nums">{children}</span>
    </div>
  )
}

/**
 * The check before the PIN: Figma 37063:40778 without auto save,
 * 37063:40923 with it (its schedule spelled out underneath).
 */
export default function GoalConfirmSheet({ open, onClose, plan, onProceed }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} showGrabber={false} padding="p-5">
      {plan && <GoalConfirmBody plan={plan} onProceed={onProceed} />}
    </BottomSheet>
  )
}

/** "This auto-save is scheduled to start on … and end on …" (Figma 37063:40923, 37042:36242). */
export function ScheduleNote({ start, end }: { start: Date; end: Date | null }) {
  return (
    <div className="flex w-full items-start gap-1 rounded-[4px] border border-[#FFEAE1] bg-[#FFF7F1] p-2">
      <img src={InformationLine} alt="" className="size-4 shrink-0" />
      <p className="font-manrope font-medium text-[10.5px] leading-4 text-[#D06400]">
        This auto-save is scheduled to start on <b className="font-bold">{longDate(start)}</b> at <b className="font-bold">{clockTime(start, true)}</b>
        {end ? (
          <>
            {' '}and end on <b className="font-bold">{longDate(end)}.</b>
          </>
        ) : (
          '.'
        )}
      </p>
    </div>
  )
}

/** The check itself, also shown inside the Move Money sheet (Figma 37259:17949). */
export function GoalConfirmBody({ plan, onProceed }: { plan: GoalPlan; onProceed: () => void }) {
  return (
        <div className="flex flex-col items-center gap-4">
          <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#F9F1D2] p-[5.455px]">
            <span className="relative size-full">
              <img src={IconWarning} alt="" className="absolute left-[9.37%] top-[9.37%] size-[81.26%]" />
            </span>
          </span>
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="font-display font-bold text-[30px] leading-normal tracking-[-1.5px] text-parkway-grey01 tabular-nums">
              ₦{naira(plan.target)}
            </p>
            <p className="font-manrope font-normal text-[12px] leading-normal text-[#808080]">Kindly double-check the details below</p>
          </div>

          <div className="flex w-full flex-col gap-2.5 rounded-[8px] border border-[#F5F5F5] bg-[#FCF8E8] px-4 py-[18px]">
            <Row label="Target Amount">₦{plan.target.toLocaleString('en-NG', { maximumFractionDigits: 2 })}</Row>
            <Row label="Goal Name">{plan.name}</Row>
            <Row label="Category">{categoryTitle(plan.category)}</Row>
            <Row label="Target Date">{isoDate(plan.targetDate)}</Row>
            {plan.autoSave && (
              <>
                <Row label="Frequency">{plan.autoSave.frequency}</Row>
                <Row label="Auto Save Amount">₦{plan.autoSave.amount.toLocaleString('en-NG', { maximumFractionDigits: 2 })}</Row>
                <Row label="Start Date & Time">{isoDateTime(plan.autoSave.start)}</Row>
                <Row label="End Date">{isoDate(plan.autoSave.end)}</Row>
              </>
            )}
          </div>

          {plan.autoSave && <ScheduleNote start={plan.autoSave.start} end={plan.autoSave.end} />}

          <button
            type="button"
            onClick={onProceed}
            className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
          >
            Proceed
          </button>
          <SavingsPartners />
        </div>
  )
}
