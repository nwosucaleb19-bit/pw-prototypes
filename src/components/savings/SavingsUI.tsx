import BottomSheet from '../BottomSheet'
import { GOALS_ENABLED } from './features'
import ShieldCheck from '../../assets/figma/savings/shield-check.svg'
import DashHeaderArc from '../../assets/figma/savings/dash-header-arc.svg'
import MoneyAdd from '../../assets/figma/savings/money-add.svg'
import IconQuestionMark from '../../assets/figma/icon-question-mark.svg'
import TajBank from '../../assets/figma/savings/taj-bank.png'
import Ndic from '../../assets/figma/savings/ndic.png'
import StepMove from '../../assets/figma/savings/step-move.svg'
import StepTimer from '../../assets/figma/savings/step-timer.svg'
import StepGrowth from '../../assets/figma/savings/step-growth.svg'
import StepWallet from '../../assets/figma/savings/step-wallet.svg'

/** The Mudarabah rules, as the intro lists them under "How it works". */
export const HOW_IT_WORKS = [
  { icon: StepMove, text: 'Move money from your wallet into savings.' },
  { icon: StepTimer, text: 'It starts earning after 24 hours.' },
  { icon: StepGrowth, text: 'Profit grows every day and is added on the 1st of each month.' },
  { icon: StepWallet, text: 'Withdraw to your wallet from the 1st to the 3rd of each month.' },
]

export function HowItWorks() {
  return (
    <ul className="flex flex-col gap-5">
      {HOW_IT_WORKS.map((s, i) => (
        <li
          key={s.text}
          className="flex items-center gap-[14px] rise-in"
          style={{ ['--d' as string]: `${120 + i * 60}ms` }}
        >
          <img src={s.icon} alt="" className="size-[36.923px] shrink-0" />
          <p className="font-manrope font-medium text-[13px] leading-normal text-black">{s.text}</p>
        </li>
      ))}
    </ul>
  )
}

/** "Powered by TAJBank", and on the intro "Insured by NDIC" beside it. */
export function SavingsPartners({ insured = false }: { insured?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <div className="flex items-center gap-1.5 rounded-[4px] bg-[#FCF8E8] px-2 py-1">
        <img src={ShieldCheck} alt="" className="size-[14px]" />
        <span className="flex items-center gap-[5px]">
          <span className="font-manrope font-normal text-[12px] leading-[1.415] text-[#727272] whitespace-nowrap">Powered by</span>
          <img src={TajBank} alt="TAJBank" className="h-[17px] w-[50px] object-cover" />
        </span>
      </div>
      {insured && (
        <div className="flex items-center gap-[5px] rounded-[4px] bg-[#FCF8E8] px-2 py-1">
          <span className="font-manrope font-normal text-[12px] leading-[1.415] text-[#727272] whitespace-nowrap">Insured by</span>
          <img src={Ndic} alt="NDIC" className="h-[17px] w-[40px] object-cover" />
        </div>
      )}
    </div>
  )
}

/** An illustration layer placed by inset percentages, as Figma exports it; `bleed` lets the image overhang its box. */
export function Layer({ inset, src, bleed, className = '' }: { inset: string; src: string; bleed?: string; className?: string }) {
  return (
    <div className={`absolute ${className}`} style={{ inset }}>
      {bleed ? (
        <div className="absolute" style={{ inset: bleed }}>
          <img src={src} alt="" className="block size-full max-w-none" />
        </div>
      ) : (
        <img src={src} alt="" className="absolute inset-0 block size-full max-w-none" />
      )}
    </div>
  )
}

/** ₦ amounts as the savings screens show them: 20,000.00 */
export const naira = (n: number, decimals = 2) =>
  n.toLocaleString('en-NG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

/** The soft arc behind the savings headers (a slightly skewed cut of the app's header arc). */
export function SavingsHeaderArc() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[-44px] h-[116px] overflow-hidden">
      <div
        className="absolute flex items-center justify-center"
        style={{ inset: 'calc(-145.51% - 1.46px) -12.53% calc(-211.24% - 3.11px) -25.07%', containerType: 'size' }}
      >
        <div
          className="flex-none"
          style={{
            width: 'hypot(68.4115cqw, -41.9247cqh)',
            height: 'hypot(-31.5885cqw, -58.0753cqh)',
            transform: 'rotate(147.82deg) skewX(4.27deg) scaleX(-1)',
          }}
        >
          <div className="relative size-full">
            <div className="absolute inset-[-2.01%_-1.68%]">
              <img src={DashHeaderArc} alt="" className="block size-full max-w-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export type ActivityStatus = 'successful' | 'pending' | 'failed'

export type SavingsActivity = {
  id: number
  /** "Top Up", "Move Funds", "Withdrawal" or "Profit Earned". */
  title: string
  amount: number
  at: Date
  /** Successful unless set. */
  status?: ActivityStatus
  /** Profit Earned only: the pot's balance before it, and the profit before 10% tax. */
  profit?: { balanceBefore: number; gross: number }
}

/** The status badge on an activity row: green, amber or red. */
export const STATUS_BADGE: Record<ActivityStatus, { label: string; bg: string; fg: string }> = {
  successful: { label: 'Successful', bg: '#EBFAE5', fg: '#44AC21' },
  pending: { label: 'Pending', bg: '#FFEFE0', fg: '#FF7A00' },
  failed: { label: 'Failed', bg: '#FFEBEB', fg: '#D94141' },
}

const activityDate = (d: Date) =>
  `${d.toLocaleString('en-US', { month: 'long' })} ${d.getDate()}, ${d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit' })}`

/** One line of a pot's Recent Activities, and of the savings History. */
export function ActivityRow({ a, hidden = false }: { a: SavingsActivity; hidden?: boolean }) {
  const badge = STATUS_BADGE[a.status ?? 'successful']
  return (
    <div className="flex w-full items-center gap-4">
      <span className="flex shrink-0 rounded-[32px] bg-[#FEF1EB] p-2">
        <img src={MoneyAdd} alt="" className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <span className="font-manrope font-semibold text-[14px] leading-normal text-parkway-grey01">{a.title}</span>
        <span
          className="rounded-[4px] px-1 py-0.5 font-manrope font-medium text-[10px] leading-4 tracking-[-0.25px]"
          style={{ background: badge.bg, color: badge.fg }}
        >
          {badge.label}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5">
        {/* Money out (a move to another pot) is red, as in Figma 36907:26193. */}
        {/* A failed one moved nothing: grey, not green or red. */}
        <span
          className={`font-manrope font-semibold text-[14px] leading-normal tabular-nums ${
            a.status === 'failed' ? 'text-parkway-grey02' : a.amount < 0 ? 'text-[#FF0000]' : 'text-[#6BC127]'
          }`}
        >
          {hidden
            ? '****'
            : a.amount < 0
              ? `- ₦${(-a.amount).toLocaleString('en-NG', { maximumFractionDigits: 2 })}`
              : `+ ₦${naira(a.amount)}`}
        </span>
        <span className="font-manrope font-medium text-[10px] leading-normal text-parkway-grey02">{activityDate(a.at)}</span>
      </span>
    </div>
  )
}

const HOW_STEPS = [
  GOALS_ENABLED
    ? ['Add money to a pot.', 'Move money from your Parkway wallet into Save Anytime or a savings goal. Minimum ₦100.']
    : ['Add money to Save Anytime.', 'Move money from your Parkway wallet into Save Anytime. Minimum ₦100.'],
  ['Starts earning after 24 hours.', 'Each deposit begins earning profit 24 hours after you add it.'],
  ['Profit grows every day.', 'Earn up to 15% expected profit a year, based on your total savings. Profit is shown after 10% tax.'],
  ['Profit added monthly.', 'Your profit is added to your savings on the 1st, then earns profit too.'],
  [
    'Withdraw at the start of the month.',
    'Withdraw to your Parkway wallet from the 1st to the 3rd of each month. You can schedule a withdrawal anytime.',
  ],
]

/** "What is a Pot?" (Figma 37618:14106), from the ? beside ACTIVE POTS. */
export function WhatIsAPotSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} showGrabber={false} padding="px-5 pt-8 pb-10">
      <div className="flex flex-col items-center gap-4 overflow-y-auto hide-scrollbar">
        <div className="flex flex-col items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#FFF0EA]">
            <img src={IconQuestionMark} alt="" className="size-6" />
          </span>
          <h2 className="text-center font-display font-medium text-[20px] leading-normal text-parkway-grey01">What is a Pot?</h2>
        </div>
        <div className="w-full font-manrope font-normal text-[14px] leading-[1.8] tracking-[-0.14px] text-parkway-grey09">
          <p>
            A pot is a place to keep part of your savings. Every saver has a <b className="font-bold">Save Anytime</b> pot for flexible
            saving, and you can create up to 10 goal pots for things like rent, school fees or Hajj.
          </p>
          <p>
            All your pots earn profit together, based on your total savings, and you can move money only from your save anytime pot to
            your goal pot anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-12 w-full shrink-0 rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
        >
          Got it
        </button>
      </div>
    </BottomSheet>
  )
}

/** "How Mudarabah Savings Works" (Figma 37209:22370), from the ? beside Total Saved. */
export function HowSavingsWorksSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} showGrabber={false} padding="px-5 pt-8 pb-10">
      <div className="flex flex-col items-center gap-4 overflow-y-auto hide-scrollbar">
        <div className="flex flex-col items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#FFF0EA]">
            <img src={IconQuestionMark} alt="" className="size-6" />
          </span>
          <h2 className="w-[243px] text-center font-display font-medium text-[20px] leading-normal text-parkway-grey01">
            How Mudarabah Savings Works
          </h2>
        </div>
        <ol className="w-full list-decimal font-manrope font-normal text-[14px] leading-[1.8] tracking-[-0.14px] text-parkway-grey09">
          {HOW_STEPS.map(([lead, rest]) => (
            <li key={lead} className="ms-[21px]">
              <span className="font-semibold">{lead}</span> {rest}
            </li>
          ))}
        </ol>
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-[4px] bg-[#FCF8E8] px-2 py-1">
            <img src={ShieldCheck} alt="" className="size-[14px]" />
            <span className="font-manrope font-normal text-[12px] leading-[1.415] text-[#727272] whitespace-nowrap">
              Your savings wallet is powered by
            </span>
            <img src={TajBank} alt="TAJBank" className="h-[17px] w-[50px] object-cover" />
          </div>
          <div className="flex items-center gap-[5px] rounded-[4px] bg-[#FCF8E8] px-2 py-1">
            <span className="font-manrope font-normal text-[12px] leading-[1.415] text-[#727272] whitespace-nowrap">and Insured by</span>
            <img src={Ndic} alt="NDIC" className="h-[17px] w-[40px] object-cover" />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-12 w-full shrink-0 rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
        >
          Got it
        </button>
      </div>
    </BottomSheet>
  )
}
