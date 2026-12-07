import { useEffect, useState } from 'react'
import BottomSheet from '../BottomSheet'
import { GoBack, SheetButton } from './SheetParts'
import { naira, type ActivityStatus } from './SavingsUI'
import CaretDown from '../../assets/figma/savings/caret-down.svg'
import { GOALS_ENABLED } from './features'

export type TxType = 'profit' | 'topup' | 'move' | 'withdrawal'

/** What the History list is narrowed to; null is "any". */
export type HistoryFilter = { potId: string | null; type: TxType | null; status: ActivityStatus | null }

export const NO_FILTER: HistoryFilter = { potId: null, type: null, status: null }

export const isFiltered = (f: HistoryFilter) => f.potId !== null || f.type !== null || f.status !== null

const TYPES: { id: TxType; label: string }[] = [
  { id: 'profit', label: 'Profit' },
  { id: 'topup', label: 'Top Up' },
  // Moves are between pots: none while goals are off.
  ...(GOALS_ENABLED ? [{ id: 'move' as const, label: 'Move' }] : []),
  { id: 'withdrawal', label: 'Withdrawal' },
]

const STATUSES: { id: ActivityStatus; label: string }[] = [
  { id: 'successful', label: 'Successful' },
  { id: 'pending', label: 'Pending' },
  { id: 'failed', label: 'Failed' },
]

type Props = {
  open: boolean
  onClose: () => void
  pots: { id: string; name: string; balance: number }[]
  /** What the list shows now: the sheet starts from it. */
  applied: HistoryFilter
  onApply: (f: HistoryFilter) => void
}

/** A grey choice; picked, it's outlined in tangerine (Figma 37110:22286). */
function Chip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-w-0 flex-1 rounded-[8px] border-2 px-1 py-1.5 font-manrope font-semibold text-[12px] leading-[1.8] whitespace-nowrap transition-colors duration-150 active:scale-[0.97] ${
        on ? 'border-parkway-tangerine01 bg-white text-parkway-tangerine01' : 'border-transparent bg-[#F0F0F0] text-parkway-grey01'
      }`}
    >
      {label}
    </button>
  )
}

function GroupLabel({ children }: { children: string }) {
  return <p className="font-manrope font-normal text-[12px] leading-[1.415] text-parkway-grey02">{children}</p>
}

/**
 * Filter the savings History by pot, type and status (Figma 37110:21819,
 * 37110:22286 once picked), with Select from Pots in the same sheet
 * (37110:22036). Tapping a picked chip again lets it go.
 */
export default function HistoryFilterSheet({ open, onClose, pots, applied, onApply }: Props) {
  const [view, setView] = useState<'filter' | 'pick'>('filter')
  const [draft, setDraft] = useState<HistoryFilter>(applied)

  // Each opening starts from what the list shows.
  useEffect(() => {
    if (!open) return
    setView('filter')
    setDraft(applied)
  }, [open, applied])

  const pot = pots.find((p) => p.id === draft.potId) ?? null
  const changed = draft.potId !== applied.potId || draft.type !== applied.type || draft.status !== applied.status
  const toggle = <K extends 'type' | 'status'>(key: K, value: HistoryFilter[K]) =>
    setDraft((d) => ({ ...d, [key]: d[key] === value ? null : value }))

  return (
    <BottomSheet
      open={open}
      onClose={() => (view === 'pick' ? setView('filter') : onClose())}
      showGrabber={false}
      padding={view === 'pick' ? 'px-5 pt-5 pb-10' : 'px-4 py-[35px]'}
    >
      <div key={view} className="min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar animate-soft-in">
        {view === 'filter' ? (
          <div className="flex flex-col items-center gap-5">
            <h2 className="w-full text-center font-manrope font-semibold text-[16px] leading-normal tracking-[-0.16px] text-parkway-grey01">Filter</h2>

            <div className="flex w-full flex-col gap-5">
              {/* With Save Anytime the only pot, there's no pot to pick. */}
              {pots.length > 1 && (
              <div className="flex flex-col gap-1.5">
                <p className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey02">Select from Pot</p>
                <button
                  type="button"
                  onClick={() => setView('pick')}
                  className="flex w-full items-center justify-between rounded-[4px] border border-parkway-grey04 px-4 py-[14px] text-left transition-colors active:bg-parkway-grey06"
                >
                  {pot ? (
                    <span key={pot.id} className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01 animate-soft-in">
                      {pot.name}
                    </span>
                  ) : (
                    <span className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey03">Select Pot</span>
                  )}
                  <img src={CaretDown} alt="" className="size-4 shrink-0" />
                </button>
              </div>
              )}

              <div className="flex flex-col gap-[15px]">
                <GroupLabel>Transaction Type</GroupLabel>
                <div className="flex w-full gap-1">
                  {TYPES.map((t) => (
                    <Chip key={t.id} on={draft.type === t.id} label={t.label} onClick={() => toggle('type', t.id)} />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-[15px]">
                <GroupLabel>Transaction Status</GroupLabel>
                <div className="flex w-full gap-4">
                  {STATUSES.map((s) => (
                    <Chip key={s.id} on={draft.status === s.id} label={s.label} onClick={() => toggle('status', s.id)} />
                  ))}
                </div>
              </div>
            </div>

            <SheetButton enabled={changed} label="Apply" onClick={() => onApply(draft)} />
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <GoBack onClick={() => setView('filter')} />
              <h2 className="font-display font-medium text-[20px] leading-normal text-parkway-grey01">Select from Pots</h2>
            </div>
            <div className="flex flex-col gap-2">
              {pots.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === draft.potId}
                  onClick={() => {
                    // The pot picked already: tapping it again shows every pot.
                    setDraft((d) => ({ ...d, potId: d.potId === p.id ? null : p.id }))
                    setView('filter')
                  }}
                  className={`flex w-full flex-col items-start gap-2 rounded-[12px] border bg-white px-4 py-3 text-left transition-colors active:bg-parkway-grey06 ${
                    p.id === draft.potId ? 'border-parkway-tangerine01/40' : 'border-parkway-grey05'
                  }`}
                >
                  <span className="font-manrope font-medium text-[13px] leading-normal tracking-[-0.26px] text-[#868686]">{p.name}</span>
                  <span className="font-display font-bold text-[18px] leading-normal tracking-[0.18px] text-parkway-grey01 tabular-nums">₦{naira(p.balance)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
