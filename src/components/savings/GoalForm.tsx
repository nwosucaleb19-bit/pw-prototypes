import { useState, type ReactNode } from 'react'
import BottomSheet from '../BottomSheet'
import Collapse from '../motion/Collapse'
import AmountPresets from '../AmountPresets'
import DatePickerDialog from './DatePickerDialog'
import {
  FREQUENCIES,
  GOAL_CATEGORIES,
  type Frequency,
  type GoalCategoryId,
  type GoalPlan,
  addDays,
  addYears,
  isoDate,
  isoDateTime,
  startOfDay,
} from './goal'
import CalendarLine from '../../assets/figma/savings/calendar-line.svg'
import QuestionOutline from '../../assets/figma/savings/question-outline.svg'
import IconQuestionMark from '../../assets/figma/icon-question-mark.svg'
import CornerTag from '../../assets/figma/savings/corner-tag.svg'
import CheckFill from '../../assets/figma/savings/check-fill.svg'

/*
 * The goal form, shared by the full-screen Create a Goal and the Create a Pot
 * steps inside the Move Money sheet: what it's for and its name, then the
 * target, its date and the auto save. `useGoalForm` holds the answers; the
 * step components lay them out; `GoalFormOverlays` adds the date pickers and
 * the auto-save note, rendered beside (not inside) any sheet.
 */

/** Digits and one decimal point, two places at most, no leading zeros. */
export function cleanAmount(v: string, max = 13) {
  let s = v.replace(/[^0-9.]/g, '')
  const dot = s.indexOf('.')
  if (dot >= 0) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '').slice(0, 2)
  s = s.replace(/^0+(?=\d)/, '')
  if (s.startsWith('.')) s = '0' + s
  return s.slice(0, max)
}

export const withCommas = (raw: string) => {
  if (!raw) return ''
  const [i, d] = raw.split('.')
  const int = (i || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return d === undefined ? int : `${int}.${d}`
}

type Picker = 'target' | 'start' | 'end' | null

/** Quick amounts for each auto save, as on the Auto-Save sheet. */
const AUTO_PRESETS = [100, 200, 500, 1000, 2000, 5000]
/** Deposits below this aren't accepted ("How Mudarabah Savings Works"). */
const MIN_AUTO_SAVE = 100

export function useGoalForm(initial?: GoalPlan | null) {
  const [category, setCategory] = useState<GoalCategoryId | null>(initial?.category ?? null)
  const [name, setName] = useState(initial?.name ?? '')
  const [raw, setRaw] = useState(initial ? initial.target.toFixed(2) : '')
  const [targetDate, setTargetDate] = useState<Date | null>(initial?.targetDate ?? null)
  const [autoSave, setAutoSave] = useState(!!initial?.autoSave)
  const [frequency, setFrequency] = useState<Frequency>(initial?.autoSave?.frequency ?? 'Daily')
  const [start, setStart] = useState<Date | null>(initial?.autoSave?.start ?? null)
  // Unset, the end date follows the target date.
  const [end, setEnd] = useState<Date | null>(initial?.autoSave?.end ?? null)
  // How much each auto save puts in, and the amount pill that's on.
  const [autoRaw, setAutoRaw] = useState(initial?.autoSave ? initial.autoSave.amount.toFixed(2) : '')
  const [autoPicked, setAutoPicked] = useState<number | null>(
    initial?.autoSave && AUTO_PRESETS.includes(initial.autoSave.amount) ? initial.autoSave.amount : null,
  )
  const [picker, setPicker] = useState<Picker>(null)
  const [helpOpen, setHelpOpen] = useState(false)

  const amount = Number(raw) || 0
  const endDate = end ?? targetDate
  const stepOneDone = !!category && name.trim().length > 0
  const autoAmount = Number(autoRaw) || 0
  const stepTwoDone = amount > 0 && !!targetDate && (!autoSave || (!!start && !!endDate && autoAmount >= MIN_AUTO_SAVE))

  const plan: GoalPlan | null =
    category && targetDate
      ? {
          category,
          name: name.trim(),
          target: amount,
          targetDate,
          autoSave: autoSave && start && endDate ? { frequency, start, end: endDate, amount: autoAmount } : null,
        }
      : null

  const pickTarget = (d: Date) => {
    setTargetDate(d)
    // The auto save can't outlast the goal.
    if (end && end > d) setEnd(null)
    if (start && start >= d) setStart(null)
  }

  const reset = () => {
    setCategory(null)
    setName('')
    setRaw('')
    setTargetDate(null)
    setAutoSave(false)
    setFrequency('Daily')
    setStart(null)
    setEnd(null)
    setAutoRaw('')
    setAutoPicked(null)
    setPicker(null)
    setHelpOpen(false)
  }

  return {
    category, setCategory, name, setName, raw, setRaw, amount,
    targetDate, pickTarget, autoSave, setAutoSave, frequency, setFrequency,
    start, setStart, endDate, setEnd, autoRaw, setAutoRaw, autoAmount, autoPicked, setAutoPicked, picker, setPicker, helpOpen, setHelpOpen,
    stepOneDone, stepTwoDone, plan, reset,
  }
}

export type GoalForm = ReturnType<typeof useGoalForm>

/** The tangerine corner and check on a picked tile. */
export function CornerCheck({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute right-[-1px] top-[-2px] h-[30px] w-[41px]"
      style={{
        opacity: on ? 1 : 0,
        transform: on ? 'scale(1)' : 'scale(0.4)',
        transformOrigin: 'top right',
        transition: on ? 'opacity 160ms ease, transform 320ms var(--ease-pop)' : 'opacity 140ms ease, transform 200ms var(--ease-arrive)',
      }}
    >
      <img src={CornerTag} alt="" className="absolute inset-0 h-[30px] w-[41px]" />
      <img src={CheckFill} alt="" className="absolute right-[6px] top-1 size-3" />
    </span>
  )
}

/** The iOS switch from the design (Figma Toggle 20109:10260). */
function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200"
      style={{ background: on ? '#F9956B' : 'rgba(120,120,128,0.16)' }}
    >
      <span
        className="absolute left-[1.42px] top-1/2 size-[19.16px] rounded-full bg-white shadow-[0_2.13px_5.68px_rgba(0,0,0,0.15),0_2.13px_0.71px_rgba(0,0,0,0.06)]"
        style={{ transform: `translate3d(${on ? 18 : 0}px, -50%, 0)`, transition: 'transform 280ms var(--ease-pop)' }}
      />
    </button>
  )
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01 whitespace-nowrap">
      {children}
    </label>
  )
}

/** A field that opens a date picker. `half` is the narrower one of a side-by-side pair. */
export function DateField({
  label,
  value,
  placeholder,
  onOpen,
  half = false,
}: {
  label: string
  value: string
  placeholder: string
  onOpen: () => void
  half?: boolean
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${half ? 'min-w-0 flex-1' : 'w-full'}`}>
      <FieldLabel>{label}</FieldLabel>
      <button
        type="button"
        onClick={onOpen}
        className={`flex w-full items-center justify-between gap-1.5 rounded-[4px] border border-parkway-grey04 py-[14px] text-left transition-colors active:bg-parkway-grey05/60 ${
          half ? 'px-2.5' : 'px-4'
        }`}
      >
        <span
          key={value}
          className={`min-w-0 truncate font-manrope font-medium text-[12px] leading-[1.415] tabular-nums ${value ? 'text-parkway-grey01 animate-soft-in' : 'text-[#C6C6C6]'}`}
        >
          {value || placeholder}
        </span>
        <img src={CalendarLine} alt="" className="size-4 shrink-0" />
      </button>
    </div>
  )
}

/**
 * What it's for and its name. `sheet` is the Create a Pot sheet's tighter
 * layout (Figma 37255:16260): 18px title, 76px tiles with 20px icons.
 */
export function GoalCategoryStep({ form, sheet = false }: { form: GoalForm; sheet?: boolean }) {
  return (
    <div className={`flex flex-col ${sheet ? 'gap-4' : ''}`}>
      <h2
        className={`font-manrope font-bold leading-normal text-black ${
          sheet ? 'text-[18px] tracking-[-0.36px]' : 'px-[22px] text-[20px] tracking-[-0.4px]'
        }`}
      >
        What are you saving for?
      </h2>

      <div className={`grid grid-cols-4 gap-1 ${sheet ? 'w-full' : 'mx-auto mt-[17px] w-[358px] max-w-[calc(100%-16px)]'}`}>
        {GOAL_CATEGORIES.map((c) => {
          const on = form.category === c.id
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => form.setCategory(c.id)}
              className={`relative flex flex-col items-center overflow-hidden rounded-[12px] transition-[background-color,transform] duration-200 active:scale-[0.97] ${
                sheet ? 'h-[76px] justify-center gap-2' : 'h-[87px] pt-3'
              }`}
              style={{ background: on ? '#FCE6DA' : '#F4F4F4' }}
            >
              <img src={sheet ? c.iconSm : c.icon} alt="" className={sheet ? 'size-5' : 'size-6'} />
              <span
                className={`font-manrope font-semibold text-[10px] leading-[1.45] whitespace-nowrap ${
                  sheet ? (c.id === 'rent' ? 'text-parkway-grey01' : 'text-[#182C3A]') : 'mt-[13px] text-[#182C3A]'
                }`}
              >
                {c.label}
              </span>
              <CornerCheck on={on} />
            </button>
          )
        })}
      </div>

      <div className={`flex flex-col gap-2 ${sheet ? '' : 'mt-[17px] px-[18px]'}`}>
        <FieldLabel htmlFor="goal-name">Goal Name</FieldLabel>
        <input
          id="goal-name"
          value={form.name}
          onChange={(e) => form.setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          enterKeyHint="done"
          autoComplete="off"
          maxLength={40}
          placeholder="Enter your goal name"
          className="w-full rounded-[4px] border border-parkway-grey04 bg-transparent px-4 py-[14px] font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01 caret-parkway-tangerine01 outline-none transition-colors placeholder:font-normal placeholder:text-[#A5A5A5] focus:border-parkway-tangerine01/60"
        />
      </div>
    </div>
  )
}

/** Select Frequency: Daily / Weekly / Monthly, the picked one tinted with the corner check. */
export function FrequencyChips({ value, onChange }: { value: Frequency; onChange: (f: Frequency) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <FieldLabel>Select Frequency</FieldLabel>
      <div className="flex gap-[7px]" role="radiogroup" aria-label="Frequency">
        {FREQUENCIES.map((f) => {
          const on = value === f
          return (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(f)}
              className="relative h-[62px] flex-1 overflow-hidden rounded-[11.16px] border font-manrope font-semibold text-[12px] transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97]"
              style={{
                background: on ? 'rgba(249,149,107,0.1)' : '#F0F0F0',
                borderColor: on ? 'rgba(249,149,107,0.4)' : 'rgba(0,107,34,0.08)',
                color: on ? '#000000' : '#999999',
              }}
            >
              {f}
              <CornerCheck on={on} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Target amount and date, and the optional auto save. */
export function GoalTargetStep({ form }: { form: GoalForm }) {
  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-1.5">
        <FieldLabel htmlFor="goal-amount">Target Amount</FieldLabel>
        <div className="flex items-center gap-2.5 rounded-[4px] border border-parkway-grey04 px-4 py-[14px] transition-colors focus-within:border-parkway-tangerine01/60">
          <span className="font-manrope font-semibold text-[14px] leading-[1.415] text-parkway-grey01">₦</span>
          <input
            id="goal-amount"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            value={withCommas(form.raw)}
            onChange={(e) => form.setRaw(cleanAmount(e.target.value))}
            onBlur={() => form.amount > 0 && form.setRaw(form.amount.toFixed(2))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
            placeholder="5,000.00"
            className="min-w-0 flex-1 bg-transparent font-manrope font-semibold text-[12px] leading-[1.415] text-parkway-grey01 caret-parkway-tangerine01 outline-none placeholder:font-normal placeholder:text-[#A5A5A5] tabular-nums"
          />
        </div>
      </div>

      <div className="mt-5">
        <DateField
          label="Target Date"
          value={form.targetDate ? isoDate(form.targetDate) : ''}
          placeholder="Select date"
          onOpen={() => form.setPicker('target')}
        />
      </div>

      {/* Enable Auto Savings */}
      <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <span className="font-manrope font-medium text-[12px] leading-normal text-parkway-grey09">Enable Auto Savings</span>
          <button type="button" aria-label="What is auto save?" onClick={() => form.setHelpOpen(true)} className="size-4 active:scale-90 transition-transform">
            <img src={QuestionOutline} alt="" className="size-4" />
          </button>
        </div>
        <Toggle on={form.autoSave} onChange={form.setAutoSave} label="Enable Auto Savings" />
      </div>

      <Collapse open={form.autoSave} duration={320}>
        <div className="flex flex-col gap-5 pt-5">
          <FrequencyChips value={form.frequency} onChange={form.setFrequency} />
          {/* Start and end side by side (Figma 37063:40675) */}
          <div className="flex gap-2">
            <DateField
              half
              label="Start Date & Time"
              value={form.start ? isoDateTime(form.start) : ''}
              placeholder="Select date & time"
              onOpen={() => form.setPicker('start')}
            />
            <DateField
              half
              label="End Date"
              value={form.endDate ? isoDate(form.endDate) : ''}
              placeholder="Select date"
              onOpen={() => form.setPicker('end')}
            />
          </div>

          {/* How much each time: the Auto-Save sheet's field and pills (Figma 37042:32390) */}
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="goal-auto-amount">Auto Save Amount</FieldLabel>
            <div
              className="flex items-center gap-2.5 rounded-[4px] border px-4 py-[14px] transition-colors focus-within:border-parkway-tangerine01/60"
              style={{ borderColor: form.autoAmount > 0 && form.autoAmount < MIN_AUTO_SAVE ? '#FC5555' : '#DDDDDD' }}
            >
              <span className="font-manrope font-semibold text-[14px] leading-[1.415] text-parkway-grey01">₦</span>
              <input
                id="goal-auto-amount"
                inputMode="decimal"
                autoComplete="off"
                enterKeyHint="done"
                value={withCommas(form.autoRaw)}
                onChange={(e) => {
                  form.setAutoRaw(cleanAmount(e.target.value, 12))
                  form.setAutoPicked(null)
                }}
                onBlur={() => form.autoAmount > 0 && form.setAutoRaw(form.autoAmount.toFixed(2))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
                placeholder="5,000.00"
                className="min-w-0 flex-1 bg-transparent font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01 caret-parkway-tangerine01 outline-none placeholder:font-normal placeholder:text-[#A5A5A5] tabular-nums"
              />
            </div>
            {form.autoAmount > 0 && form.autoAmount < MIN_AUTO_SAVE && (
              <p className="font-manrope font-medium text-[11px] text-[#D94141] animate-soft-in" aria-live="polite">
                The minimum auto save is ₦{MIN_AUTO_SAVE}
              </p>
            )}
            <AmountPresets
              presets={AUTO_PRESETS}
              size="large"
              selected={form.autoPicked}
              onPick={(p) => {
                form.setAutoRaw(`${p}.00`)
                form.setAutoPicked(p)
              }}
            />
          </div>
        </div>
      </Collapse>
    </div>
  )
}

/** The three date pickers and the Enable Auto Save note (Figma 37209:22752). */
export function GoalFormOverlays({ form }: { form: GoalForm }) {
  const today = startOfDay(new Date())
  const tomorrow = addDays(today, 1)
  const farthest = addYears(today, 10)
  const close = () => form.setPicker(null)
  return (
    <>
      {/* Target date: a date only */}
      <DatePickerDialog open={form.picker === 'target'} onClose={close} value={form.targetDate} min={tomorrow} max={farthest} onChoose={form.pickTarget} />
      {/* Auto save start: a date and a time */}
      <DatePickerDialog
        open={form.picker === 'start'}
        withTime
        onClose={close}
        value={form.start}
        min={tomorrow}
        max={form.endDate ? addDays(form.endDate, -1) : farthest}
        onChoose={form.setStart}
      />
      <DatePickerDialog
        open={form.picker === 'end'}
        onClose={close}
        value={form.endDate}
        min={form.start ? addDays(startOfDay(form.start), 1) : addDays(tomorrow, 1)}
        max={form.targetDate ?? farthest}
        onChoose={form.setEnd}
      />

      <BottomSheet open={form.helpOpen} onClose={() => form.setHelpOpen(false)} showGrabber={false} padding="px-5 pt-8 pb-10">
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#FFF0EA]">
              <img src={IconQuestionMark} alt="" className="size-6" />
            </span>
            <h2 className="text-center font-display font-medium text-[20px] leading-normal text-parkway-grey01">Enable Auto Save</h2>
          </div>
          <p className="text-center font-manrope font-normal text-[14px] leading-[1.8] tracking-[-0.14px] text-parkway-grey09">
            We’ll automatically move money from your spending wallet into this goal on your chosen days. You can pause or cancel anytime.
          </p>
          <button
            type="button"
            onClick={() => form.setHelpOpen(false)}
            className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
          >
            Got it
          </button>
        </div>
      </BottomSheet>
    </>
  )
}
