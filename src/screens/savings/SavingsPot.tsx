import { useEffect, useRef, useState } from 'react'
import MoveMoneySheet, { type MovePot, type MoveRequest } from '../../components/savings/MoveMoneySheet'
import type { GoalPlan } from '../../components/savings/goal'
import { GOALS_ENABLED } from '../../components/savings/features'
import type { AutoSave, AutoSaveAction, AutoSavePlanInput } from '../../components/savings/autoSave'
import { usePotActions } from '../../components/savings/PotActions'
import { ActivityRow, SavingsHeaderArc, SavingsPartners, naira, type SavingsActivity } from '../../components/savings/SavingsUI'
import { useToast } from '../../onboarding/ui'
import BackArrow from '../../assets/figma/back-arrow.svg'
import Eye from '../../assets/figma/savings/eye.svg'
import ArrowTiny from '../../assets/figma/arrow-tiny.svg'

type Props = {
  /** This pot's id: Move opens with it in From. */
  id: string
  name: string
  balance: number
  /** This pot's profit so far: credited, plus what's built up this month. */
  totalProfit: number
  /** The figure beside total profit: yesterday's, or this month's, after tax. */
  profitBadge: { amount: number; label: string }
  /** Every transaction: Recent Activities' See All. */
  onOpenHistory: () => void
  activity: SavingsActivity[]
  /** Set for a targeted savings goal, which has its own dashboard layout. */
  goal?: { target: number; expectedProfit: number; targetDate: Date }
  walletBalance: number
  walletAccount: string
  onBack: () => void
  /** A confirmed top up, ready for the PIN. */
  onTopUp: (amount: number) => void
  /** Every pot, for Move Money. */
  pots: MovePot[]
  /** A confirmed move, ready for the PIN. */
  onMove: (move: MoveRequest) => void
  /** A pot made inside Move Money, ready for the PIN. */
  onCreatePot: (plan: GoalPlan) => void
  /** A confirmed withdrawal to the spending wallet, ready for the PIN: now, or scheduled with profit. */
  onWithdraw: (amount: number, scheduledFor?: Date) => void
  /** A withdrawal with profit is waiting for the 1st–5th: a timer on Withdraw. */
  scheduledWithdrawal?: { amount: number; at: Date } | null
  /** Delete it, confirmed: on to the PIN. */
  onDeleteSchedule?: () => void
  /** This pot's auto save: null when there's none yet. */
  autoSave: AutoSave | null
  /** A new auto save, checked: on to the PIN. */
  onAutoSaveSetup: (plan: AutoSavePlanInput) => void
  /** An edit to the auto save, checked: saved straight away. */
  onAutoSaveEdit: (plan: AutoSavePlanInput) => void
  /** Pause, resume or cancel, confirmed: on to the PIN. */
  onAutoSaveAction: (action: Exclude<AutoSaveAction, 'setup'>) => void
  /** Open Move Money on arrival (back from making a pot inside it). */
  openMove?: boolean
  onMoveOpened?: () => void
}

/**
 * A savings pot's own dashboard. Save Anytime (Figma 36879:22413) has
 * Top Up / Move / Withdraw / Auto Save and yesterday's profit. A goal
 * (37063:39576) shows its target and expected profit, with just Top Up and
 * Auto Save. Both end with Recent Activities.
 */
export default function SavingsPot({
  id,
  name,
  balance,
  totalProfit,
  profitBadge,
  onOpenHistory,
  activity,
  goal,
  walletBalance,
  walletAccount,
  onBack,
  onTopUp,
  pots,
  onMove,
  onCreatePot,
  onWithdraw,
  scheduledWithdrawal = null,
  onDeleteSchedule,
  autoSave,
  onAutoSaveSetup,
  onAutoSaveEdit,
  onAutoSaveAction,
  openMove = false,
  onMoveOpened,
}: Props) {
  const [hidden, setHidden] = useState(false)
  const [moveOpen, setMoveOpen] = useState(false)
  const toast = useToast()

  // Back from making a pot inside Move Money: pick up where it left off,
  // once the screen has slid in. The flag is cleared when the sheet opens.
  const movedOpened = useRef(onMoveOpened)
  movedOpened.current = onMoveOpened
  useEffect(() => {
    if (!openMove) return
    const t = window.setTimeout(() => {
      setMoveOpen(true)
      movedOpened.current?.()
    }, 260)
    return () => window.clearTimeout(t)
  }, [openMove])
  const mask = (s: string) => (hidden ? '****' : s)

  const { tiles, sheets } = usePotActions({
    id,
    name,
    balance,
    goal,
    walletBalance,
    walletAccount,
    onTopUp,
    onWithdraw,
    scheduledWithdrawal,
    onDeleteSchedule,
    // Moving needs another pot: none while goals are off.
    onMoveTap: GOALS_ENABLED ? () => setMoveOpen(true) : undefined,
    autoSave,
    onAutoSaveSetup,
    onAutoSaveEdit,
    onAutoSaveAction,
  })
  // Save Anytime alone: its buttons live on the savings dashboard, so this
  // screen is just the balance and Recent Activities.
  const showActions = GOALS_ENABLED || !!goal

  return (
    <div className="relative h-full w-full bg-parkway-grey06 flex flex-col overflow-hidden">
      <header className="relative h-[72px] shrink-0 border-b border-[#F5F5F5]">
        <SavingsHeaderArc />
        <button
          type="button"
          aria-label="Go back"
          onClick={onBack}
          className="absolute left-[10px] top-[14px] flex size-7 items-center justify-center active:scale-95 transition-transform"
        >
          <img src={BackArrow} alt="" className="size-5 rotate-90" />
        </button>
        <h1 className="absolute left-1/2 top-4 -translate-x-1/2 font-display font-medium text-[20px] leading-[1.52] text-parkway-grey01 whitespace-nowrap">
          {name}
        </h1>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar">
        <div className="mx-auto flex w-[345px] max-w-[calc(100%-28px)] flex-col items-center gap-[30px] pt-[31px] pb-6">
          {/* Balance */}
          <section className="flex flex-col items-center gap-1.5 rise-in">
            <p className="font-manrope font-medium text-[13px] leading-[1.4] tracking-[-0.13px] text-parkway-grey09">Total Balance</p>
            <div className="relative flex items-center gap-1.5">
              <span className="font-manrope font-bold text-[16px] tracking-[-0.48px] text-[#979797]">₦</span>
              <span className="font-display font-bold text-[30px] leading-[1.4] tracking-[-0.3px] text-black tabular-nums">
                {mask(naira(balance))}
              </span>
              <button
                type="button"
                aria-label={hidden ? 'Show balance' : 'Hide balance'}
                aria-pressed={hidden}
                onClick={() => setHidden((h) => !h)}
                className="absolute left-[calc(100%+16px)] top-1/2 size-[30px] -translate-y-1/2 active:scale-90 transition-transform"
              >
                <img src={Eye} alt="" className="size-[30px]" style={{ opacity: hidden ? 0.5 : 1, transition: 'opacity 200ms ease' }} />
              </button>
            </div>
            {goal ? (
              <div className="flex items-start gap-3">
                <span className="rounded-[10px] bg-parkway-grey05 px-2 font-manrope font-semibold text-[11px] leading-[22px] tracking-[-0.22px] text-parkway-grey09 whitespace-nowrap">
                  Target: ₦{goal.target.toLocaleString('en-NG', { maximumFractionDigits: 2 })}
                </span>
                <span className="rounded-[10px] bg-[#EBFAE5] px-2 font-manrope text-[11px] leading-[22px] text-[#24753A] whitespace-nowrap">
                  <span className="font-bold">+ ₦{mask(goal.expectedProfit.toLocaleString('en-NG'))}</span>{' '}
                  <span className="font-medium">expected profit</span>
                </span>
              </div>
            ) : (
              // Total profit, then yesterday's or this month's: a green badge once
              // there is some (Figma 36907:26193), plain grey text before, as on the dashboard.
              <div className={`flex items-start ${profitBadge.amount > 0 ? 'gap-2' : 'gap-3'}`}>
                <span className="rounded-[10px] bg-parkway-grey05 px-2 font-manrope text-[11px] leading-[22px] tracking-[-0.22px] text-parkway-grey01 whitespace-nowrap">
                  <b className="font-bold">₦{mask(naira(totalProfit))}</b> <span className="font-medium">total profit</span>
                </span>
                {profitBadge.amount > 0 ? (
                  <span className="rounded-[10px] bg-[#EBFAE5] px-2 font-manrope text-[11px] leading-[22px] text-[#24753A] whitespace-nowrap">
                    <b className="font-bold">+₦{mask(naira(profitBadge.amount))}</b>{' '}
                    <span className="font-medium">{profitBadge.label}</span>
                  </span>
                ) : (
                  <span className="font-manrope font-semibold text-[11px] leading-[22px] tracking-[-0.22px] text-[#868686] whitespace-nowrap">
                    ₦{mask(naira(0))} {profitBadge.label}
                  </span>
                )}
              </div>
            )}
          </section>

          {showActions && (
            <div className="w-full rise-in" style={{ ['--d' as string]: '60ms' }}>
              {tiles}
            </div>
          )}

          {/* Recent Activities */}
          <section className="flex w-full flex-col gap-4 rise-in" style={{ ['--d' as string]: '120ms' }}>
            <div className="flex items-center justify-between">
              <p className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.28px] text-[#313131]">Recent Activities</p>
              {activity.length > 0 && (
                <button type="button" onClick={onOpenHistory} className="flex items-center gap-[3px] active:opacity-60">
                  <span className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.14px] text-parkway-tangerine01">
                    See All
                  </span>
                  <img src={ArrowTiny} alt="" className="size-4 -rotate-90" />
                </button>
              )}
            </div>
            <div className="w-full rounded-[8px] border border-[#F5F5F5] bg-white p-4">
              {activity.length > 0 ? (
                <div className="flex flex-col gap-8">
                  {activity.slice(0, 5).map((a) => (
                    <div key={a.id} className="animate-soft-in">
                      <ActivityRow a={a} hidden={hidden} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1 py-6 text-center">
                  <p className="font-manrope font-semibold text-[14px] text-parkway-grey01">No activity yet</p>
                  <p className="font-manrope font-medium text-[12px] text-parkway-grey02">Your top ups and profit will show here.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <footer className="h-14 shrink-0 bg-parkway-grey06 pt-[15px]">
        <SavingsPartners />
      </footer>

      {toast.el}

      {sheets}

      <MoveMoneySheet
        open={moveOpen}
        onClose={() => setMoveOpen(false)}
        pots={pots}
        defaultFromId={id}
        onConfirm={(move) => {
          setMoveOpen(false)
          onMove(move)
        }}
        onCreatePot={(plan) => {
          setMoveOpen(false)
          onCreatePot(plan)
        }}
      />
    </div>
  )
}
