import { useEffect, useRef, useState } from 'react'
import TopUpSheet from '../../components/savings/TopUpSheet'
import WithdrawSheet from '../../components/savings/WithdrawSheet'
import MoveMoneySheet, { type MovePot, type MoveRequest } from '../../components/savings/MoveMoneySheet'
import type { GoalPlan } from '../../components/savings/goal'
import { GOALS_ENABLED } from '../../components/savings/features'
import AutoSaveSheet from '../../components/savings/AutoSaveSheet'
import AutoSaveStatusSheet from '../../components/savings/AutoSaveStatusSheet'
import type { AutoSave, AutoSaveAction, AutoSavePlanInput } from '../../components/savings/autoSave'
import BottomSheet from '../../components/BottomSheet'
import CreatedMark from '../../components/CreatedMark'
import PauseIcon from '../../assets/figma/savings/autosave/pause.svg'
import { ActivityRow, SavingsHeaderArc, SavingsPartners, naira, type SavingsActivity } from '../../components/savings/SavingsUI'
import { useToast } from '../../onboarding/ui'
import BackArrow from '../../assets/figma/back-arrow.svg'
import Eye from '../../assets/figma/savings/eye.svg'
import PlusCircle from '../../assets/figma/savings/plus-circle.svg'
import ArrowsLeftRight from '../../assets/figma/savings/arrows-left-right.svg'
import ArrowFatLineDown from '../../assets/figma/savings/arrow-fat-line-down.svg'
import Refresh from '../../assets/figma/savings/refresh.svg'
import ArrowTiny from '../../assets/figma/arrow-tiny.svg'

type Props = {
  /** This pot's id: Move opens with it in From. */
  id: string
  name: string
  balance: number
  /** Profit this pot has made today. */
  profitToday: number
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
  /** A confirmed withdrawal to the spending wallet, ready for the PIN. */
  onWithdraw: (amount: number) => void
  /**
   * This pot's auto save: null when there's none yet. Left out, the pot
   * has no auto save here (goals for now).
   */
  autoSave?: AutoSave | null
  /** A new auto save, checked: on to the PIN. */
  onAutoSaveSetup?: (plan: AutoSavePlanInput) => void
  /** An edit to the auto save, checked: saved straight away. */
  onAutoSaveEdit?: (plan: AutoSavePlanInput) => void
  /** Pause, resume or cancel, confirmed: on to the PIN. */
  onAutoSaveAction?: (action: Exclude<AutoSaveAction, 'setup'>) => void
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
  profitToday,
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
  autoSave,
  onAutoSaveSetup,
  onAutoSaveEdit,
  onAutoSaveAction,
  openMove = false,
  onMoveOpened,
}: Props) {
  const [hidden, setHidden] = useState(false)
  const [topUpOpen, setTopUpOpen] = useState(false)
  const [moveOpen, setMoveOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  // Auto save: the set-up / edit form, the status sheet, and the edit's "done".
  const [autoFormOpen, setAutoFormOpen] = useState(false)
  const [autoStatusOpen, setAutoStatusOpen] = useState(false)
  const [editDoneOpen, setEditDoneOpen] = useState(false)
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
  const soon = (what: string) => () => toast.show(`${what} isn’t part of this prototype yet`)
  const mask = (s: string) => (hidden ? '****' : s)

  const topUp = { label: 'Top Up', icon: PlusCircle, iconSize: 18, onClick: () => setTopUpOpen(true) }
  const autoSaveTile = {
    label: 'Auto Save',
    icon: Refresh,
    iconSize: 16,
    // With one: its status. Without: set one up.
    onClick: autoSave === undefined ? soon('Auto Save') : () => (autoSave ? setAutoStatusOpen(true) : setAutoFormOpen(true)),
  }
  const actions = goal
    ? [topUp, autoSaveTile]
    : [
        topUp,
        // Moving needs another pot: none while goals are off.
        ...(GOALS_ENABLED ? [{ label: 'Move', icon: ArrowsLeftRight, iconSize: 18, onClick: () => setMoveOpen(true) }] : []),
        { label: 'Withdraw', icon: ArrowFatLineDown, iconSize: 18, onClick: () => setWithdrawOpen(true) },
        autoSaveTile,
      ]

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
            ) : profitToday > 0 ? (
              // Figma 36907:26193
              <span className="rounded-[10px] bg-[#EBFAE5] px-2 font-manrope text-[11px] leading-[22px] text-[#24753A] whitespace-nowrap">
                <span className="font-bold">+ ₦{mask(naira(profitToday, 0))}</span> <span className="font-medium">profit today</span>
              </span>
            ) : (
              <span className="rounded-[10px] bg-parkway-grey05 px-2 font-manrope text-[11px] leading-[22px] text-parkway-grey01 whitespace-nowrap">
                <span className="font-bold">₦0</span> <span className="font-medium">profit today</span>
              </span>
            )}
          </section>

          {/* Top Up / Move / Withdraw / Auto Save, or a goal's Top Up / Auto Save in one row */}
          <div className={`grid w-full gap-1.5 px-5 rise-in ${actions.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`} style={{ ['--d' as string]: '60ms' }}>
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={a.onClick}
                className="flex h-[77px] flex-col items-center justify-center gap-2 rounded-[10px] bg-[#F2F2F2] active:scale-[0.97] active:bg-[#EAEAEA] transition-[transform,background-color]"
              >
                <img src={a.icon} alt="" style={{ width: a.iconSize, height: a.iconSize }} />
                <span className="relative font-manrope font-semibold text-[12px] leading-[1.415] text-black">
                  {a.label}
                  {/* Auto Save's state beside its label: ON (Figma 37042:36876) or paused (37042:37922) */}
                  {a === autoSaveTile && autoSave && (
                    // Centred on the label; the entrance animation sits on the inner span
                    // so its transform can't undo the centring.
                    <span className="absolute left-[calc(100%+5px)] top-1/2 flex w-max -translate-y-1/2">
                      <span key={autoSave.status} className="animate-soft-in">
                        {autoSave.status === 'running' ? (
                          <span className="block rounded-[6px] bg-[#F5FEF1] px-1.5 py-0.5 font-manrope font-bold text-[10px] leading-4 tracking-[-0.25px] text-[#44AC21]">
                            ON
                          </span>
                        ) : (
                          <span className="block rounded-[6px] bg-[#FFF6E9] px-1.5 py-1" aria-label="Paused">
                            <img src={PauseIcon} alt="" className="block size-3 max-w-none" />
                          </span>
                        )}
                      </span>
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>

          {/* Recent Activities */}
          <section className="flex w-full flex-col gap-4 rise-in" style={{ ['--d' as string]: '120ms' }}>
            <div className="flex items-center justify-between">
              <p className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.28px] text-[#313131]">Recent Activities</p>
              {activity.length > 0 && (
                <button type="button" onClick={soon('All activities')} className="flex items-center gap-[3px] active:opacity-60">
                  <span className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.14px] text-parkway-tangerine01">See All</span>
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

      <TopUpSheet
        open={topUpOpen}
        onClose={() => setTopUpOpen(false)}
        walletBalance={walletBalance}
        walletAccount={walletAccount}
        onConfirm={(amount) => {
          setTopUpOpen(false)
          onTopUp(amount)
        }}
      />

      <WithdrawSheet
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        pots={[{ id, name, balance }]}
        fixedPotId={id}
        onConfirm={(_, amount) => {
          setWithdrawOpen(false)
          onWithdraw(amount)
        }}
      />

      {autoSave !== undefined && (
        <>
          <AutoSaveSheet
            open={autoFormOpen}
            onClose={() => setAutoFormOpen(false)}
            potName={name}
            editing={autoSave}
            // A goal's auto save stops by its target date.
            latestEnd={goal?.targetDate}
            onConfirm={(plan) => {
              setAutoFormOpen(false)
              if (autoSave) {
                onAutoSaveEdit?.(plan)
                window.setTimeout(() => setEditDoneOpen(true), 320)
              } else onAutoSaveSetup?.(plan)
            }}
          />
          {autoSave && (
            <AutoSaveStatusSheet
              open={autoStatusOpen}
              onClose={() => setAutoStatusOpen(false)}
              potName={name}
              autoSave={autoSave}
              onEdit={() => {
                setAutoStatusOpen(false)
                window.setTimeout(() => setAutoFormOpen(true), 320)
              }}
              onAction={(action) => {
                setAutoStatusOpen(false)
                onAutoSaveAction?.(action)
              }}
            />
          )}
          {/* Edit Successful! (Figma 37481:16501) */}
          <BottomSheet open={editDoneOpen} onClose={() => setEditDoneOpen(false)} showGrabber={false} padding="px-5 pt-5 pb-10">
            <div className="flex flex-col items-center gap-4">
              <div className="flex flex-col items-center gap-1.5">
                <CreatedMark />
                <p className="font-manrope font-bold text-[18px] leading-normal tracking-[-0.54px] text-[#1F2937]">Edit Successful!</p>
              </div>
              <button
                type="button"
                onClick={() => setEditDoneOpen(false)}
                className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
              >
                Done
              </button>
            </div>
          </BottomSheet>
        </>
      )}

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
