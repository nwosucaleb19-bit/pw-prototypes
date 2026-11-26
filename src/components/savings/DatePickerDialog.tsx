import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Collapse from '../motion/Collapse'
import { MONTHS_LONG, clockTime, sameDay, startOfDay } from './goal'
import CaretRight from '../../assets/figma/savings/caret-right-orange.svg'
import WarningCircle from '../../assets/figma/savings/warning-circle-red.svg'

type Props = {
  open: boolean
  onClose: () => void
  value: Date | null
  /** First and last days that can be picked. */
  min: Date
  max: Date
  /** Date & Time (Figma 37397:15962): a time must be picked too. */
  withTime?: boolean
  onChoose: (d: Date) => void
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MONTHS_3 = MONTHS_LONG.map((m) => m.slice(0, 3))
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1)
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5)
const DEFAULT_TIME = { hour: 9, minute: 0, pm: false }

type Time = typeof DEFAULT_TIME

const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth()
const clamp = (d: Date, lo: Date, hi: Date) => (d < lo ? lo : d > hi ? hi : d)

/**
 * The date picker (Figma 37397:15807), and with `withTime` the date and time
 * picker (37397:15962, 37397:16149 when Choose is tapped with no time). The
 * month title switches to a month grid for far-off dates; Select Time opens
 * hour, minute and AM/PM wheels.
 */
export default function DatePickerDialog({ open, onClose, value, min, max, withTime = false, onChoose }: Props) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const [day, setDay] = useState<Date>(() => clamp(startOfDay(value ?? min), min, max))
  const [view, setView] = useState<Date>(() => monthStart(value ?? min))
  const [mode, setMode] = useState<'days' | 'months'>('days')
  const [time, setTime] = useState<Time | null>(null)
  const [timeOpen, setTimeOpen] = useState(false)
  const [timeError, setTimeError] = useState(false)

  // Each opening starts from the field's current value.
  useEffect(() => {
    if (!open) return
    const start = clamp(startOfDay(value ?? min), startOfDay(min), max)
    setDay(start)
    setView(monthStart(start))
    setMode('days')
    setTime(
      value && withTime
        ? { hour: value.getHours() % 12 || 12, minute: value.getMinutes() - (value.getMinutes() % 5), pm: value.getHours() >= 12 }
        : null,
    )
    setTimeOpen(false)
    setTimeError(false)
  }, [open])

  useEffect(() => {
    if (open) {
      setMounted(true)
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
      return () => cancelAnimationFrame(r)
    }
    setShown(false)
    const t = window.setTimeout(() => setMounted(false), 220)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!mounted) return null

  const minDay = startOfDay(min)
  const maxDay = startOfDay(max)
  const today = startOfDay(new Date())
  const canPrev = mode === 'days' ? monthIndex(view) > monthIndex(minDay) : view.getFullYear() > minDay.getFullYear()
  const canNext = mode === 'days' ? monthIndex(view) < monthIndex(maxDay) : view.getFullYear() < maxDay.getFullYear()
  const step = (dir: 1 | -1) =>
    setView((v) => (mode === 'days' ? new Date(v.getFullYear(), v.getMonth() + dir, 1) : new Date(v.getFullYear() + dir, v.getMonth(), 1)))

  // Leading blanks, then the month's days.
  const lead = view.getDay()
  const count = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1)),
  ]

  const openTime = () => {
    setTimeOpen((o) => !o)
    // Opening the wheels shows a time, so that counts as picking one.
    setTime((t) => t ?? DEFAULT_TIME)
    setTimeError(false)
  }

  const choose = () => {
    if (withTime && !time) {
      setTimeError(true)
      return
    }
    const d = new Date(day)
    if (withTime && time) d.setHours((time.hour % 12) + (time.pm ? 12 : 0), time.minute)
    onChoose(d)
    onClose()
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-4" role="presentation">
      <div
        className="absolute inset-0 bg-black/[0.61]"
        style={{ opacity: shown ? 1 : 0, transition: 'opacity 220ms ease' }}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={withTime ? 'Select date and time' : 'Select date'}
        className="relative flex w-[324px] max-w-full flex-col gap-8 bg-white px-4 py-3"
        style={{
          opacity: shown ? 1 : 0,
          transform: shown ? 'none' : 'scale(0.94)',
          transition: 'opacity 220ms ease, transform 320ms var(--ease-pop)',
        }}
      >
        <div className="flex flex-col gap-[7px]">
          {/* Month and year, and the month arrows */}
          <div className="flex items-center justify-between py-[5px]">
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'days' ? 'months' : 'days'))}
              aria-expanded={mode === 'months'}
              className="flex items-center gap-[3px] active:opacity-60"
            >
              <span className="font-sans font-semibold text-[14.7px] leading-[20.75px] tracking-[-0.37px] text-black">
                {mode === 'days' ? `${MONTHS_LONG[view.getMonth()]} ${view.getFullYear()}` : view.getFullYear()}
              </span>
              <img
                src={CaretRight}
                alt=""
                className="size-[14px]"
                style={{ transform: mode === 'months' ? 'rotate(90deg)' : 'none', transition: 'transform 240ms var(--ease-arrive)' }}
              />
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={mode === 'days' ? 'Previous month' : 'Previous year'}
                disabled={!canPrev}
                onClick={() => step(-1)}
                className="flex size-[22px] items-center justify-center disabled:opacity-30 active:scale-90 transition-transform"
              >
                <img src={CaretRight} alt="" className="size-5 rotate-180" />
              </button>
              <button
                type="button"
                aria-label={mode === 'days' ? 'Next month' : 'Next year'}
                disabled={!canNext}
                onClick={() => step(1)}
                className="flex size-[22px] items-center justify-center disabled:opacity-30 active:scale-90 transition-transform"
              >
                <img src={CaretRight} alt="" className="size-5" />
              </button>
            </div>
          </div>

          {mode === 'days' ? (
            <div key={`d-${monthIndex(view)}`} className="flex flex-col gap-[7px] animate-soft-in">
              <div className="grid grid-cols-7">
                {WEEKDAYS.map((w) => (
                  <span key={w} className="text-center font-sans font-semibold text-[11.24px] leading-[15.56px] uppercase text-[rgba(60,60,67,0.3)]">
                    {w}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-y-[4.3px]">
                {cells.map((d, i) => {
                  if (!d) return <span key={`b${i}`} className="h-[44px]" />
                  const off = d < minDay || d > maxDay
                  const on = sameDay(d, day)
                  const isToday = sameDay(d, today)
                  return (
                    <button
                      key={d.getDate()}
                      type="button"
                      disabled={off}
                      aria-pressed={on}
                      aria-label={d.toDateString()}
                      onClick={() => setDay(d)}
                      className="relative flex h-[44px] items-center justify-center"
                    >
                      <span
                        className="absolute left-1/2 top-1/2 size-[38px] rounded-full bg-[#FEEAE1]"
                        style={{
                          opacity: on ? 1 : 0,
                          transform: `translate(-50%, -50%) scale(${on ? 1 : 0.6})`,
                          transition: 'opacity 160ms ease, transform 280ms var(--ease-pop)',
                        }}
                      />
                      <span
                        className="relative font-sans uppercase transition-[font-size] duration-150"
                        style={{
                          fontSize: on ? 20.75 : 17.29,
                          fontWeight: on ? 500 : 400,
                          lineHeight: '20.75px',
                          color: on || isToday ? '#F9956B' : off ? '#C6C6C6' : '#000000',
                        }}
                      >
                        {d.getDate()}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            <div key={`m-${view.getFullYear()}`} className="grid grid-cols-3 gap-2 py-2 animate-soft-in">
              {MONTHS_3.map((m, i) => {
                const first = new Date(view.getFullYear(), i, 1)
                const last = new Date(view.getFullYear(), i + 1, 0)
                const off = last < minDay || first > maxDay
                const on = i === view.getMonth()
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={off}
                    onClick={() => {
                      setView(first)
                      setMode('days')
                    }}
                    className="h-11 rounded-[10px] font-sans text-[16px] transition-colors disabled:text-[#C6C6C6] active:scale-95"
                    style={{ background: on ? '#FEEAE1' : 'transparent', color: off ? undefined : on ? '#F9956B' : '#000000', fontWeight: on ? 600 : 400 }}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
          )}

          {withTime && (
            <>
              <button type="button" onClick={openTime} aria-expanded={timeOpen} className="flex items-center justify-between pt-[14px] active:opacity-70">
                <span className="font-manrope font-semibold text-[17.29px] leading-[20.75px] tracking-[0.33px] text-black">Select Time</span>
                <span className="flex items-center gap-1">
                  {time && (
                    <span key={`${time.hour}${time.minute}${time.pm}`} className="font-manrope font-semibold text-[14px] text-parkway-tangerine01 tabular-nums animate-soft-in">
                      {clockTime(new Date(2000, 0, 1, (time.hour % 12) + (time.pm ? 12 : 0), time.minute), true)}
                    </span>
                  )}
                  <img
                    src={CaretRight}
                    alt=""
                    className="size-6"
                    style={{ transform: timeOpen ? 'rotate(90deg)' : 'none', transition: 'transform 240ms var(--ease-arrive)' }}
                  />
                </span>
              </button>
              <Collapse open={timeOpen && !!time} duration={280}>
                {time && (
                  <div className="relative mt-2 flex h-[102px] items-stretch justify-center gap-2">
                    <span className="pointer-events-none absolute inset-x-0 top-[34px] h-[34px] rounded-[8px] bg-[#FEF5F1]" />
                    <Wheel label="Hour" items={HOURS.map(String)} index={time.hour - 1} onChange={(i) => setTime({ ...time, hour: i + 1 })} />
                    <span className="relative self-center font-manrope font-semibold text-[17px] text-black">:</span>
                    <Wheel label="Minute" items={MINUTES.map((m) => String(m).padStart(2, '0'))} index={time.minute / 5} onChange={(i) => setTime({ ...time, minute: i * 5 })} />
                    <Wheel label="AM or PM" items={['AM', 'PM']} index={time.pm ? 1 : 0} onChange={(i) => setTime({ ...time, pm: i === 1 })} />
                  </div>
                )}
              </Collapse>
              <Collapse open={timeError} duration={240}>
                <p className="flex items-center gap-1" aria-live="polite">
                  <img src={WarningCircle} alt="" className="size-4" />
                  <span className="font-manrope font-semibold text-[10px] tracking-[0.33px] text-[#FD521B]">
                    You must select time before you proceed
                  </span>
                </p>
              </Collapse>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={choose}
          className="w-full rounded-[8px] bg-parkway-tangerine01 py-2 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
        >
          Choose
        </button>
      </div>
    </div>
  )
}

const ROW = 34

/** One column of a time wheel: snaps to rows, the middle row is the value. */
function Wheel({ label, items, index, onChange }: { label: string; items: string[]; index: number; onChange: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const settle = useRef<number | undefined>(undefined)

  // Land on the current value without animating.
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = index * ROW
  }, [])

  const onScroll = () => {
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      const el = ref.current
      if (!el) return
      const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / ROW)))
      if (i !== index) onChange(i)
    }, 90)
  }

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      onScroll={onScroll}
      className="relative w-[62px] snap-y snap-mandatory overflow-y-auto hide-scrollbar"
      style={{ paddingBlock: ROW, maskImage: 'linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent)' }}
    >
      {items.map((it, i) => (
        <button
          key={it}
          type="button"
          role="option"
          aria-selected={i === index}
          onClick={() => ref.current?.scrollTo({ top: i * ROW, behavior: 'smooth' })}
          className="flex w-full snap-center items-center justify-center font-manrope font-semibold text-[17px] tabular-nums transition-colors"
          style={{ height: ROW, color: i === index ? '#000000' : '#B2B2B2' }}
        >
          {it}
        </button>
      ))}
    </div>
  )
}
