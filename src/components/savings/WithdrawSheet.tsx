import { useCallback, useEffect, useState } from 'react'
import BottomSheet from '../BottomSheet'
import Collapse from '../motion/Collapse'
import TopAlert from './TopAlert'
import DatePickerDialog from './DatePickerDialog'
import { DateField } from './GoalForm'
import { clockTime, isoDateTime, longDate, startOfDay } from './goal'
import { inProfitWindow, nextProfitWindow } from './profit'
import { AmountField, ConfirmView, GoBack, SheetButton, SheetHeader, short } from './SheetParts'
import { naira } from './SavingsUI'
import WithdrawDisc from '../../assets/figma/savings/move/withdraw-disc.svg'
import CaretDown from '../../assets/figma/savings/caret-down.svg'
import Hourglass from '../../assets/figma/savings/withdraw/hourglass.png'
import HourglassClock from '../../assets/figma/savings/withdraw/clock.svg'
import Trash from '../../assets/figma/savings/withdraw/trash.svg'
import WarningGold from '../../assets/figma/savings/withdraw/warning-circle-gold.svg'
import InfoOrange from '../../assets/figma/savings/withdraw/information-line-orange.svg'
import IconWarning from '../../assets/figma/icon-warning-circle.svg'

export type WithdrawPot = {
  id: string
  name: string
  balance: number
  /** A goal whose target isn't met yet: its money stays put. */
  locked?: boolean
}

type Props = {
  open: boolean
  onClose: () => void
  /** The pots to withdraw from (only Save Anytime, and goals that have met their target, can). */
  pots: WithdrawPot[]
  /**
   * Set from a pot's own dashboard, or the savings dashboard when Save
   * Anytime is the only pot: that pot, not picked. Unset, from the main
   * dashboard: Select from Pot first (37209:22815).
   */
  fixedPotId?: string
  /** Checked and confirmed: on to the PIN. `scheduledFor` is set for a withdrawal with profit, later. */
  onConfirm: (potId: string, amount: number, scheduledFor?: Date) => void
  /** A withdrawal with profit already waiting: Withdraw shows it instead (Figma 38027:32322). */
  scheduled?: { amount: number; at: Date } | null
  /** Delete it, confirmed: on to the PIN. */
  onDeleteSchedule?: () => void
}

/** Whole days from today to the day, at least one. */
function daysUntil(d: Date, now = new Date()) {
  return Math.max(1, Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / 86_400_000))
}
const inDays = (n: number) => `${n} day${n === 1 ? '' : 's'}`

/** The sheets' two-button row: grey on the left, Close in tangerine (Figma 38027:32755). */
const greyButton =
  'flex min-w-0 flex-1 items-center justify-center gap-2.5 rounded-[8px] bg-parkway-grey05 py-[11.5px] font-manrope font-semibold text-[14px] leading-[1.8] text-parkway-grey01 active:scale-[0.98] active:bg-[#E6E6E6] transition-[transform,background-color]'
const closeButton =
  'w-[120px] shrink-0 rounded-[8px] bg-parkway-tangerine01 py-[11.5px] font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform'

const EMPTY = 'You cannot withdraw from an empty pot'
const LOCKED = 'You cannot withdraw from this pot until target is met'

/**
 * Withdraw with profit later, or without it now (Figma 38028:40212),
 * outside the 1st–5th; with one already scheduled, that one and Delete.
 */
type View = 'choice' | 'form' | 'schedule' | 'pick' | 'confirm' | 'scheduled' | 'delete'

/**
 * Withdraw savings to the spending wallet. From the 1st to the 5th, savings
 * go out with their profit: the amount, then the check. The rest of the
 * month, a choice first (38028:40212): schedule a withdrawal with profit
 * for next month's 1st–5th (38028:40684, its date in 38028:40920), or
 * withdraw now without profit (36975:18133). From the main dashboard the
 * pot is picked first (37209:22815); a goal short of its target or an
 * empty pot can't be.
 */
export default function WithdrawSheet({ open, onClose, pots, fixedPotId, onConfirm, scheduled, onDeleteSchedule }: Props) {
  const windowOpen = inProfitWindow()
  const start: View = scheduled ? 'scheduled' : windowOpen ? 'form' : 'choice'
  const [view, setView] = useState<View>(start)
  // Which form the check came from: now, or scheduled with profit.
  const [kind, setKind] = useState<'now' | 'scheduled'>('now')
  const [potId, setPotId] = useState<string | null>(fixedPotId ?? null)
  const [raw, setRaw] = useState('')
  const [when, setWhen] = useState<Date | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [alert, setAlert] = useState<{ text: string; id: number } | null>(null)

  const pot = pots.find((p) => p.id === potId) ?? null
  const amount = Number(raw) || 0
  const amountOk = !!pot && amount > 0 && amount <= pot.balance
  const canProceed = kind === 'scheduled' ? amountOk && !!when : amountOk
  const remaining = (pot?.balance ?? 0) - amount
  const profitWindow = nextProfitWindow()

  const warn = useCallback((text: string) => setAlert({ text, id: Date.now() }), [])
  const clearAlert = useCallback(() => setAlert(null), [])

  // Each opening starts afresh.
  useEffect(() => {
    if (!open) return
    setView(start)
    setKind('now')
    setPotId(fixedPotId ?? null)
    setRaw('')
    setWhen(null)
    setAlert(null)
  }, [open, fixedPotId, start])

  const pick = (p: WithdrawPot) => {
    if (p.locked) return warn(LOCKED)
    if (p.balance <= 0) return warn(EMPTY)
    if (p.id !== potId) setRaw('')
    setPotId(p.id)
    setView(kind === 'scheduled' ? 'schedule' : 'form')
  }

  const choose = (next: 'now' | 'scheduled') => {
    setKind(next)
    setView(next === 'scheduled' ? 'schedule' : 'form')
  }

  const backToForm = () => setView(kind === 'scheduled' ? 'schedule' : 'form')
  const onBackdrop = () => (view === 'pick' || view === 'confirm' ? backToForm() : view === 'delete' ? setView('scheduled') : onClose())

  // Without a fixed pot: Select from Pot, then the amount once there's a pot.
  const potAndAmount = (
    <div className="flex flex-col">
      {!fixedPotId && (
        <div className="flex flex-col gap-1.5 pb-5">
          <p className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01">Select from Pot</p>
          <button
            type="button"
            onClick={() => setView('pick')}
            className="flex w-full items-center justify-between rounded-[4px] border border-parkway-grey04 px-4 py-[14px] text-left transition-colors active:bg-parkway-grey06"
          >
            {pot ? (
              <span
                key={pot.id}
                className="font-manrope font-semibold text-[12px] leading-[1.415] tracking-[-0.24px] text-parkway-grey01 tabular-nums animate-soft-in"
              >
                {pot.name} - ₦{naira(pot.balance)}
              </span>
            ) : (
              <span className="font-manrope font-medium text-[12px] leading-[1.415] text-[#C6C6C6]">Select Pot</span>
            )}
            <img src={CaretDown} alt="" className="size-4 shrink-0" />
          </button>
        </div>
      )}
      <Collapse open={!!pot} duration={280}>
        {pot && (
          <AmountField
            id="withdraw-amount"
            raw={raw}
            onRaw={setRaw}
            balance={pot.balance}
            fillLabel="Select All"
            afterLabel="Available Balance After Withdrawal"
            overMessage={`Amount is more than your ${pot.name} balance`}
            onEmpty={() => warn(EMPTY)}
          />
        )}
      </Collapse>
    </div>
  )

  return (
    <>
      <BottomSheet
        open={open}
        onClose={onBackdrop}
        showGrabber={false}
        padding={
          view === 'choice' || view === 'scheduled' || view === 'delete' ? 'px-5 pt-8 pb-10' : view === 'pick' ? 'px-5 pt-5 pb-10' : 'p-5'
        }
      >
        <div key={view} className="min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar animate-soft-in">
          {view === 'choice' && (
            <div className="flex flex-col items-center gap-5">
              {/* The hourglass with its clock */}
              <span className="relative size-[60px] shrink-0">
                <img src={Hourglass} alt="" className="size-[60px] object-cover" />
                <img src={HourglassClock} alt="" className="absolute left-[25.5px] top-[25px] size-[35px]" />
              </span>
              <div className="flex flex-col items-center gap-4 text-center">
                <h2 className="w-[307px] max-w-full font-manrope font-bold text-[20px] leading-[1.2] tracking-[-1px] text-parkway-grey01">
                  Withdraw with your profit earned
                </h2>
                <p className="font-manrope font-medium text-[14px] leading-[1.2] tracking-[-0.7px] text-[#808080]">
                  You can schedule your withdrawal with profit between the <b className="font-bold">1st and 5th</b> of next month. Or
                  withdraw now without profit.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={() => choose('scheduled')}
                  className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
                >
                  Withdraw with profit
                </button>
                <button
                  type="button"
                  onClick={() => choose('now')}
                  className="h-12 w-full rounded-[8px] bg-parkway-grey05 font-manrope font-semibold text-[14px] leading-[1.8] text-parkway-grey01 active:scale-[0.98] active:bg-[#E6E6E6] transition-[transform,background-color]"
                >
                  Withdraw now
                </button>
              </div>
            </div>
          )}

          {view === 'form' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-8">
                <SheetHeader
                  icon={WithdrawDisc}
                  title={windowOpen ? 'Withdraw' : 'Withdraw without profit'}
                  subtitle={
                    windowOpen
                      ? 'Withdraw your savings and profit to your spending wallet'
                      : 'Withdraw savings to your spending wallet without your profit'
                  }
                  onClose={onClose}
                />
                {potAndAmount}
              </div>
              <SheetButton enabled={canProceed} label="Proceed" onClick={() => setView('confirm')} />
            </div>
          )}

          {view === 'schedule' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-8">
                <SheetHeader
                  icon={WithdrawDisc}
                  title="Schedule Withdraw"
                  subtitle="Schedule to withdraw your savings with profit earned"
                  onClose={onClose}
                />
                <div className="flex flex-col gap-5">
                  <DateField
                    label="Withdrawal Date & Time"
                    value={when ? isoDateTime(when) : ''}
                    placeholder="Select date"
                    onOpen={() => setPickerOpen(true)}
                  />
                  {potAndAmount}
                </div>
              </div>
              <SheetButton enabled={canProceed} label="Proceed" onClick={() => setView('confirm')} />
            </div>
          )}

          {view === 'pick' && (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-4">
                <GoBack onClick={backToForm} />
                <h2 className="font-display font-medium text-[20px] leading-normal text-parkway-grey01">Select from Pots</h2>
              </div>
              <div className="flex flex-col gap-4">
                <p className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.28px] text-[#313131]">Active Pots</p>
                <div className="flex flex-col gap-2">
                  {pots.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      // Locked goals look set aside (Figma 37209:24457); a tap says why.
                      aria-disabled={p.locked}
                      onClick={() => pick(p)}
                      className={`flex w-full flex-col items-start gap-2 border border-parkway-grey05 p-4 text-left transition-colors ${
                        p.locked ? 'rounded-[12px] bg-[#F6F6F6]' : 'rounded-[16px] bg-white active:bg-parkway-grey06'
                      } ${p.id === potId ? 'border-parkway-tangerine01/40' : ''}`}
                    >
                      <span className="font-manrope font-medium text-[12px] leading-normal tracking-[-0.24px] text-parkway-grey09">
                        {p.name}
                      </span>
                      <span className="font-display font-bold text-[18px] leading-normal tracking-[0.18px] text-parkway-grey01 tabular-nums">
                        ₦{naira(p.balance)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {view === 'scheduled' && scheduled && (
            // One already waiting (Figma 38027:32322): delete it, or close.
            <div className="flex flex-col items-center gap-5">
              <span className="relative size-[60px] shrink-0">
                <img src={Hourglass} alt="" className="size-[60px] object-cover" />
                <img src={HourglassClock} alt="" className="absolute left-[25.5px] top-[25px] size-[35px]" />
              </span>
              <div className="flex w-full flex-col items-center gap-2">
                <h2 className="w-[307px] max-w-full text-center font-manrope font-bold text-[20px] leading-[1.2] tracking-[-1px] text-parkway-grey01">
                  Your withdrawal with profit will occur in {inDays(daysUntil(scheduled.at))}
                </h2>
                <div className="flex w-full items-start gap-1.5 rounded-[4px] bg-[rgba(255,199,0,0.1)] p-2">
                  <img src={WarningGold} alt="" className="size-[18px] shrink-0" />
                  <p className="min-w-0 flex-1 font-manrope font-medium text-[12px] leading-[1.415] text-[#AA8500]">
                    You currently have a scheduled withdrawal for <b className="font-bold">{longDate(scheduled.at)}</b> at{' '}
                    <b className="font-bold">{clockTime(scheduled.at, true)}</b>
                  </p>
                </div>
              </div>
              <div className="flex w-full gap-4">
                <button type="button" onClick={() => setView('delete')} className={greyButton}>
                  <img src={Trash} alt="" className="size-[18px]" />
                  Delete Schedule
                </button>
                <button type="button" onClick={onClose} className={closeButton}>
                  Close
                </button>
              </div>
            </div>
          )}

          {view === 'delete' && scheduled && (
            // Are you sure? (Figma 38027:33406)
            <div className="flex flex-col items-center gap-5">
              <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#F9F1D2] p-[5.455px]">
                <span className="relative size-full">
                  <img src={IconWarning} alt="" className="absolute left-[9.37%] top-[9.37%] size-[81.26%]" />
                </span>
              </span>
              <div className="flex w-[307px] max-w-full flex-col items-center gap-4 text-center">
                <h2 className="font-manrope font-bold text-[20px] leading-[1.2] tracking-[-1px] text-parkway-grey01">
                  Delete your scheduled withdrawal?
                </h2>
                <p className="font-manrope font-medium text-[14px] leading-[1.2] tracking-[-0.7px] text-[#808080]">
                  Your withdrawal with profit will happen in {inDays(daysUntil(scheduled.at))}. This action cannot be undone.
                </p>
              </div>
              <div className="flex w-full gap-4">
                <button type="button" onClick={() => onDeleteSchedule?.()} className={greyButton}>
                  Yes, Delete
                </button>
                <button type="button" onClick={onClose} className={closeButton}>
                  Close
                </button>
              </div>
            </div>
          )}

          {view === 'confirm' && pot && (
            <ConfirmView
              amount={amount}
              rows={
                kind === 'scheduled' && when
                  ? // With profit (Figma 38028:41156): the amount plus whatever profit it has made by then.
                    [
                      [
                        'Amount Withdraw',
                        <>
                          {short(amount)} <span className="text-[#44AC21]">+ profit</span>
                        </>,
                      ],
                      ...(fixedPotId ? [] : ([['From', pot.name]] as [string, string][])),
                      ['Remaining Bal. After', short(remaining)],
                      ['Withdrawal Date', isoDateTime(when)],
                    ]
                  : [
                      [fixedPotId ? 'Amount Withdraw' : 'Amount', short(amount)],
                      [fixedPotId ? 'Pot' : 'From', pot.name],
                      ['Remaining Bal. After', short(remaining)],
                    ]
              }
              note={
                kind === 'scheduled' && when ? (
                  <div className="flex w-full items-start gap-1 rounded-[4px] border border-[#FFEAE1] bg-[#FFF7F1] p-2">
                    <img src={InfoOrange} alt="" className="size-4 shrink-0" />
                    <p className="min-w-0 flex-1 font-manrope font-medium text-[10.5px] leading-4 text-[#D06400]">
                      This withdrawal will be scheduled to occur on <b className="font-bold">{longDate(when)}</b> at{' '}
                      <b className="font-bold">{clockTime(when, true)}.</b>
                    </p>
                  </div>
                ) : undefined
              }
              action={kind === 'scheduled' ? 'Schedule' : 'Withdraw'}
              onBack={backToForm}
              onConfirm={() => onConfirm(pot.id, amount, kind === 'scheduled' && when ? when : undefined)}
            />
          )}
        </div>
      </BottomSheet>

      {/* Next month's 1st–5th only (Figma 38028:40920), with a time */}
      <DatePickerDialog
        open={pickerOpen}
        withTime
        onClose={() => setPickerOpen(false)}
        value={when}
        min={profitWindow.start}
        max={profitWindow.end}
        onChoose={setWhen}
      />
      <TopAlert alert={alert} onDone={clearAlert} />
    </>
  )
}
