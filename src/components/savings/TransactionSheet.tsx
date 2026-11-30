import { useRef, type ReactNode } from 'react'
import BottomSheet from '../BottomSheet'
import { naira, type ActivityStatus, type SavingsActivity } from './SavingsUI'
import { receiptDateTime } from './goal'

/** The receipt's own badge colours, a shade deeper than the list's. */
const BADGE: Record<ActivityStatus, { label: string; bg: string; fg: string }> = {
  successful: { label: 'Successful', bg: '#C8EED3', fg: '#24753A' },
  pending: { label: 'Pending', bg: '#FFEFE0', fg: '#FF7A00' },
  failed: { label: 'Failed', bg: '#FFEBEB', fg: '#D94141' },
}

/** 20 digits, the same each time for the same transaction. */
export function reference(a: SavingsActivity) {
  const digits = String(Math.abs(a.id)).replace(/\D/g, '')
  return (digits + '09876543210987654321').slice(0, 20)
}

/** The rows under the amount, for each kind of transaction. */
function rowsFor(a: SavingsActivity, potName: string): [string, ReactNode][] {
  const at: [string, ReactNode] = ['Date & Time', receiptDateTime(a.at)]
  const ref: [string, ReactNode] = ['Reference', reference(a)]
  if (a.profit) {
    const net = a.amount
    const wht = Math.round((a.profit.gross - net) * 100) / 100
    return [
      ['Bal. before Profit', `₦${naira(a.profit.balanceBefore)}`],
      ['Bal. after Profit', `₦${naira(a.profit.balanceBefore + net)}`],
      ['Gross Profit', `₦${naira(a.profit.gross)}`],
      ['WHT (10%)', `₦${naira(wht)}`],
      ['Net Profit', `₦${naira(net)}`],
      ref,
      at,
    ]
  }
  if (a.title === 'Move Funds') return [[a.amount < 0 ? 'Moved from' : 'Moved to', potName], ref, at]
  if (a.title === 'Withdrawal') return [['From', potName], ['To', 'Spending wallet'], ref, at]
  return [['Pot', potName], ['From', 'Spending wallet'], ref, at]
}

/**
 * One savings transaction from History (Figma 37110:22904, Profit Earned):
 * the amount and its status, then the details. Top ups, moves and
 * withdrawals follow the same layout with their own rows.
 */
export default function TransactionSheet({
  item,
  onClose,
}: {
  item: { a: SavingsActivity; potName: string } | null
  onClose: () => void
}) {
  // Keep showing the last one while the sheet slides away.
  const last = useRef(item)
  if (item) last.current = item
  const shown = item ?? last.current
  const badge = shown ? BADGE[shown.a.status ?? 'successful'] : null
  return (
    <BottomSheet open={!!item} onClose={onClose} showGrabber={false} padding="px-5 pt-5 pb-10">
      {shown && badge && (
        <div className="flex min-h-0 flex-col gap-8 overflow-y-auto hide-scrollbar">
          <div className="flex items-start justify-between rounded-[8px] border border-[#F5F5F5] bg-[#FCF8E8] p-5">
            <div className="flex flex-col">
              <p className="-mb-1 font-manrope font-normal text-[14px] leading-[25.2px] text-[#959595]">Amount</p>
              <p className="font-manrope font-extrabold text-[24px] leading-normal text-[#1F2937] tabular-nums">₦{naira(Math.abs(shown.a.amount))}</p>
            </div>
            <span
              className="rounded-[10px] px-2 font-manrope font-bold text-[11px] leading-[22px] whitespace-nowrap"
              style={{ background: badge.bg, color: badge.fg }}
            >
              {badge.label}
            </span>
          </div>
          <dl className="flex flex-col gap-3">
            {rowsFor(shown.a, shown.potName).map(([k, v]) => (
              <div key={k} className="flex flex-col gap-2">
                <dt className="font-manrope font-medium text-[14px] leading-normal text-parkway-grey02">{k}</dt>
                <dd className="font-manrope font-bold text-[14px] leading-normal text-[#1F2937] tabular-nums break-all">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </BottomSheet>
  )
}
