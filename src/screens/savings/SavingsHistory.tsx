import { useMemo, useState } from 'react'
import HeaderBar from '../../components/HeaderBar'
import { PillTab, PillTabs } from '../../components/PillTabs'
import { ActivityRow, type SavingsActivity } from '../../components/savings/SavingsUI'
import HistoryFilterSheet, { NO_FILTER, isFiltered, type HistoryFilter, type TxType } from '../../components/savings/HistoryFilterSheet'
import TransactionSheet from '../../components/savings/TransactionSheet'
import DatePickerDialog from '../../components/savings/DatePickerDialog'
import { DateField, FieldLabel } from '../../components/savings/GoalForm'
import { addYears, isoDate, startOfDay } from '../../components/savings/goal'
import { PrimaryButton, TextInput, useToast } from '../../onboarding/ui'
import FilterIcon from '../../assets/figma/savings/history/filter.svg'
import CalendarIcon from '../../assets/figma/savings/history/calendar.svg'

type Pot = {
  id: string
  name: string
  balance: number
  activity: SavingsActivity[]
}

type Props = {
  /** Every pot, each with its own activity: History shows them all together. */
  pots: Pot[]
  /** The account's email, filled in on Statement. */
  email: string
  onBack: () => void
}

const TYPE_OF: Record<string, TxType> = {
  'Profit Earned': 'profit',
  'Top Up': 'topup',
  'Move Funds': 'move',
  Withdrawal: 'withdrawal',
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Savings History, from History on the savings dashboard: every pot's
 * transactions, newest first (Figma 37110:21349), each opening its receipt
 * (37110:22904); Filter (37110:21819 → 37110:22036 → 37110:22286). The
 * Statement tab sends a statement for a date range (37110:22641).
 */
export default function SavingsHistory({ pots, email, onBack }: Props) {
  const [tab, setTab] = useState<'history' | 'statement'>('history')
  const toast = useToast()

  return (
    <div className="relative h-full w-full bg-parkway-grey06 flex flex-col overflow-hidden">
      <HeaderBar title="History" onBack={onBack} />
      <div className="shrink-0 px-4 pt-[19px]" role="tablist">
        <PillTabs>
          <PillTab active={tab === 'history'} onClick={() => setTab('history')}>
            History
          </PillTab>
          <PillTab active={tab === 'statement'} onClick={() => setTab('statement')}>
            Statement
          </PillTab>
        </PillTabs>
      </div>

      {tab === 'history' ? <HistoryList pots={pots} onSoon={toast.show} /> : <StatementForm defaultEmail={email} onSent={toast.show} />}

      {toast.el}
    </div>
  )
}

function HistoryList({ pots, onSoon }: { pots: Pot[]; onSoon: (msg: string) => void }) {
  const [filter, setFilter] = useState<HistoryFilter>(NO_FILTER)
  const [filterOpen, setFilterOpen] = useState(false)
  const [open, setOpen] = useState<{
    a: SavingsActivity
    potName: string
  } | null>(null)

  const all = useMemo(
    () =>
      pots.flatMap((p) => p.activity.map((a) => ({ a, pot: p }))).sort((x, y) => y.a.at.getTime() - x.a.at.getTime() || y.a.id - x.a.id),
    [pots],
  )
  const shown = all.filter(
    ({ a, pot }) =>
      (!filter.potId || pot.id === filter.potId) &&
      (!filter.type || TYPE_OF[a.title] === filter.type) &&
      (!filter.status || (a.status ?? 'successful') === filter.status),
  )
  const filtered = isFiltered(filter)

  return (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar px-5 pt-[19px] pb-8 animate-soft-in">
        <div className="flex flex-col gap-[3px]">
          <div className="-mr-3.5 flex items-center justify-between">
            <p className="font-manrope font-semibold text-[14px] leading-[1.8] text-parkway-grey01">
              {filtered ? 'Filtered Transactions' : 'All Transaction History'}
            </p>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Filter"
                onClick={() => setFilterOpen(true)}
                className="relative size-[50px] active:scale-90 transition-transform"
              >
                <img src={FilterIcon} alt="" className="size-[50px]" />
                {/* A filter is on. */}
                {filtered && <span className="absolute right-[14px] top-[14px] size-1.5 rounded-full bg-parkway-tangerine01" />}
              </button>
              <button
                type="button"
                aria-label="Pick a date"
                onClick={() => onSoon('Filtering by date isn’t part of this prototype yet')}
                className="size-[50px] active:scale-90 transition-transform"
              >
                <img src={CalendarIcon} alt="" className="size-[50px]" />
              </button>
            </div>
          </div>

          {shown.length > 0 ? (
            <ul key={JSON.stringify(filter)} className="flex flex-col gap-3">
              {shown.map(({ a, pot }, i) => (
                <li key={`${pot.id}-${a.id}`} className="rise-in" style={{ ['--d' as string]: `${Math.min(i, 8) * 40}ms` }}>
                  <button
                    type="button"
                    onClick={() => setOpen({ a, potName: pot.name })}
                    className="w-full rounded-[8px] border border-[#F5F5F5] bg-white px-4 py-3 text-left active:scale-[0.99] active:bg-parkway-grey06 transition-[transform,background-color]"
                  >
                    <ActivityRow a={a} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 pt-16 text-center animate-soft-in">
              <p className="font-manrope font-semibold text-[14px] text-parkway-grey01">
                {filtered ? 'No transactions match this filter' : 'No transactions yet'}
              </p>
              <p className="max-w-[240px] font-manrope font-normal text-[12px] leading-normal text-[#868686]">
                {filtered
                  ? 'Try another pot, type or status.'
                  : 'Money you add, move or withdraw, and the profit you earn, will show here.'}
              </p>
            </div>
          )}

          {filtered && (
            <button
              type="button"
              onClick={() => setFilter(NO_FILTER)}
              className="mt-4 self-center font-manrope font-semibold text-[13px] text-parkway-tangerine01 active:opacity-60"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Outside the scroller, so they cover the whole screen. */}
      <HistoryFilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        pots={pots}
        applied={filter}
        onApply={(f) => {
          setFilter(f)
          setFilterOpen(false)
        }}
      />
      <TransactionSheet item={open} onClose={() => setOpen(null)} />
    </>
  )
}

function StatementForm({ defaultEmail, onSent }: { defaultEmail: string; onSent: (msg: string) => void }) {
  const today = startOfDay(new Date())
  const earliest = addYears(today, -2)
  const [email, setEmail] = useState(defaultEmail)
  const [start, setStart] = useState(() => new Date(today.getFullYear(), today.getMonth() - 3, today.getDate()))
  const [end, setEnd] = useState(today)
  const [picker, setPicker] = useState<'start' | 'end' | null>(null)
  const [touched, setTouched] = useState(false)
  const [sending, setSending] = useState(false)

  const emailOk = EMAIL.test(email.trim())

  const send = () => {
    setSending(true)
    window.setTimeout(() => {
      setSending(false)
      onSent(`Statement sent to ${email.trim()}`)
    }, 1200)
  }

  return (
    <>
      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar px-5 pt-[29px] pb-6 animate-soft-in">
        <div className="flex flex-col gap-[30px]">
          <p className="text-center font-manrope font-medium text-[12px] leading-normal text-[#868686]">
            Please enter your email address and select the date range to get your statement sent to you.
          </p>
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="statement-email">Email Address</FieldLabel>
              <TextInput
                id="statement-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched(true)}
                placeholder="Enter your email address"
                error={touched && !emailOk}
                className="text-[12px]"
              />
              {touched && !emailOk && (
                <p className="font-manrope font-medium text-[11px] text-[#D94141] animate-soft-in" aria-live="polite">
                  Enter a valid email address
                </p>
              )}
            </div>
            <DateField label="Start Date" value={isoDate(start)} placeholder="Select date" onOpen={() => setPicker('start')} />
            <DateField label="End Date" value={isoDate(end)} placeholder="Select date" onOpen={() => setPicker('end')} />
          </div>
        </div>
      </div>

      <div className="shrink-0 px-5 pb-10 pt-3">
        <PrimaryButton disabled={!emailOk} loading={sending} loadingText="Sending…" onClick={send} onBlockedPress={() => setTouched(true)}>
          Confirm
        </PrimaryButton>
      </div>

      <DatePickerDialog
        open={picker === 'start'}
        onClose={() => setPicker(null)}
        value={start}
        min={earliest}
        max={end}
        onChoose={(d) => {
          setStart(d)
          setPicker(null)
        }}
      />
      <DatePickerDialog
        open={picker === 'end'}
        onClose={() => setPicker(null)}
        value={end}
        min={start}
        max={today}
        onChoose={(d) => {
          setEnd(d)
          setPicker(null)
        }}
      />
    </>
  )
}
