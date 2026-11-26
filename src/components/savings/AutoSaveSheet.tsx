import { useEffect, useRef, useState } from 'react'
import BottomSheet from '../BottomSheet'
import AmountPresets from '../AmountPresets'
import DatePickerDialog from './DatePickerDialog'
import { ScheduleNote } from './GoalConfirmSheet'
import { DateField, FieldLabel, FrequencyChips, cleanAmount, withCommas } from './GoalForm'
import { ConfirmView, SheetButton, SheetHeader, short } from './SheetParts'
import { MIN_TOP_UP } from './TopUpSheet'
import type { AutoSave, AutoSavePlanInput } from './autoSave'
import { type Frequency, addDays, addYears, isoDate, isoDateTime, startOfDay } from './goal'
import HeadEllipse from '../../assets/figma/savings/autosave/head-ellipse.svg'
import HeadRefresh from '../../assets/figma/savings/autosave/head-refresh.svg'

const PRESETS = [100, 200, 500, 1000, 2000, 5000]

type Props = {
  open: boolean
  onClose: () => void
  potName: string
  /** Set: Edit for Auto-Save (Figma 37209:19551), filled in from it. */
  editing?: AutoSave | null
  /** The last day it may run to (a goal's target date). */
  latestEnd?: Date
  /** Checked: on to the PIN (a new one) or saved (an edit). */
  onConfirm: (plan: AutoSavePlanInput) => void
}

/** The tangerine refresh in its peach disc, at the head of the sheet. */
export function AutoSaveIcon({ size = 30, ellipse = HeadEllipse, glyph = HeadRefresh }: { size?: number; ellipse?: string; glyph?: string }) {
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <img src={ellipse} alt="" className="absolute inset-0 size-full" />
      <img src={glyph} alt="" className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2" />
    </span>
  )
}

/**
 * Auto-Save for a pot (Figma 36975:30537 empty, 36975:31649 / 37042:32390
 * filled) and its check (37042:36242); the same form edits a running one.
 * The start uses the date-and-time picker (36975:30814, 36975:31144).
 */
export default function AutoSaveSheet({ open, onClose, potName, editing, latestEnd, onConfirm }: Props) {
  const [view, setView] = useState<'form' | 'confirm'>('form')
  const [frequency, setFrequency] = useState<Frequency>('Daily')
  const [start, setStart] = useState<Date | null>(null)
  const [end, setEnd] = useState<Date | null>(null)
  const [raw, setRaw] = useState('')
  const [picked, setPicked] = useState<number | null>(null)
  const [picker, setPicker] = useState<'start' | 'end' | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Each opening starts afresh, or from the plan being edited.
  useEffect(() => {
    if (!open) return
    setView('form')
    setFrequency(editing?.frequency ?? 'Daily')
    setStart(editing?.start ?? null)
    setEnd(editing?.end ?? null)
    setRaw(editing ? editing.amount.toFixed(2) : '')
    setPicked(editing && PRESETS.includes(editing.amount) ? editing.amount : null)
    setPicker(null)
  }, [open, editing])

  const today = startOfDay(new Date())
  const tomorrow = addDays(today, 1)
  const farthest = latestEnd ?? addYears(today, 10)

  const amount = Number(raw) || 0
  const tooLow = amount > 0 && amount < MIN_TOP_UP
  const canNext = !!start && amount >= MIN_TOP_UP
  const plan: AutoSavePlanInput | null = start ? { frequency, start, end, amount } : null

  const pickStart = (d: Date) => {
    setStart(d)
    // The end can't come before the start.
    if (end && startOfDay(end) <= startOfDay(d)) setEnd(null)
  }

  return (
    <>
      {/* The form is tall: let it rise nearly to the top so Next shows without scrolling. */}
      <BottomSheet
        open={open}
        onClose={view === 'confirm' ? () => setView('form') : onClose}
        showGrabber={false}
        padding="p-5"
        maxHeight="calc(100% - 12px)"
      >
        <div key={view} className="min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar animate-soft-in">
          {view === 'form' ? (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-8">
                <SheetHeader
                  icon={<AutoSaveIcon />}
                  title={editing ? 'Edit for Auto-Save' : `Auto-Save for ${potName}`}
                  subtitle={editing ? undefined : 'Automatically save into your pot'}
                  onClose={onClose}
                />
                <div className="flex flex-col gap-5">
                  <FrequencyChips value={frequency} onChange={setFrequency} />
                  <DateField
                    label="Start Date & Time"
                    value={start ? isoDateTime(start) : ''}
                    placeholder="Select date"
                    onOpen={() => setPicker('start')}
                  />
                  <DateField
                    label="End Date (Optional)"
                    value={end ? isoDate(end) : ''}
                    placeholder="Select date"
                    onOpen={() => setPicker('end')}
                  />

                  <div className="flex flex-col gap-2">
                    <FieldLabel htmlFor="autosave-amount">Amount</FieldLabel>
                    <div
                      className="flex items-center gap-2.5 rounded-[4px] border px-4 py-[14px] transition-colors focus-within:border-parkway-tangerine01/60"
                      style={{ borderColor: tooLow ? '#FC5555' : '#DDDDDD' }}
                      onClick={() => inputRef.current?.focus()}
                    >
                      <span className="font-manrope font-semibold text-[14px] leading-[1.415] text-parkway-grey01">₦</span>
                      <input
                        ref={inputRef}
                        id="autosave-amount"
                        inputMode="decimal"
                        autoComplete="off"
                        enterKeyHint="done"
                        value={withCommas(raw)}
                        onChange={(e) => {
                          setRaw(cleanAmount(e.target.value, 12))
                          setPicked(null)
                        }}
                        onBlur={() => amount > 0 && setRaw(amount.toFixed(2))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur()
                        }}
                        placeholder="5,000.00"
                        aria-invalid={tooLow}
                        className="min-w-0 flex-1 bg-transparent font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01 caret-parkway-tangerine01 outline-none placeholder:font-normal placeholder:text-[#A5A5A5] tabular-nums"
                      />
                    </div>
                    {tooLow && (
                      <p className="font-manrope font-medium text-[11px] text-[#D94141] animate-soft-in" aria-live="polite">
                        The minimum auto save is ₦{MIN_TOP_UP}
                      </p>
                    )}
                    <AmountPresets
                      presets={PRESETS}
                      size="large"
                      selected={picked}
                      onPick={(p) => {
                        setRaw(`${p}.00`)
                        setPicked(p)
                      }}
                    />
                  </div>
                </div>
              </div>
              <SheetButton enabled={canNext} label="Next" onClick={() => setView('confirm')} />
            </div>
          ) : (
            plan && (
              <ConfirmView
                amount={plan.amount}
                rows={[
                  ['Amount', short(plan.amount)],
                  ['From', potName],
                  ['Frequency', plan.frequency],
                  ['Start Date & Time', isoDateTime(plan.start)],
                  ...(plan.end ? ([['End Date', isoDate(plan.end)]] as [string, string][]) : []),
                ]}
                note={<ScheduleNote start={plan.start} end={plan.end} />}
                action="Proceed"
                onBack={() => setView('form')}
                onConfirm={() => onConfirm(plan)}
              />
            )
          )}
        </div>
      </BottomSheet>

      {/* Beside the sheet so they cover it */}
      <DatePickerDialog
        open={picker === 'start'}
        withTime
        onClose={() => setPicker(null)}
        value={start}
        min={tomorrow}
        max={end ? addDays(end, -1) : farthest}
        onChoose={pickStart}
      />
      <DatePickerDialog
        open={picker === 'end'}
        onClose={() => setPicker(null)}
        value={end}
        min={start ? addDays(startOfDay(start), 1) : addDays(tomorrow, 1)}
        max={farthest}
        onChoose={setEnd}
      />
    </>
  )
}
