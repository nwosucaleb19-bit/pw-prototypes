import { useState } from 'react'
import { HowSavingsWorksSheet, Layer, SavingsHeaderArc, SavingsPartners, WhatIsAPotSheet, naira } from '../../components/savings/SavingsUI'
import { GOAL_CATEGORIES, type GoalCategoryId } from '../../components/savings/goal'
import WithdrawSheet from '../../components/savings/WithdrawSheet'
import { usePotActions } from '../../components/savings/PotActions'
import type { AutoSave, AutoSaveAction, AutoSavePlanInput } from '../../components/savings/autoSave'
import { GOALS_ENABLED } from '../../components/savings/features'
import { useToast } from '../../onboarding/ui'
import BackArrow from '../../assets/figma/back-arrow.svg'
import HelpIcon from '../../assets/figma/help-icon.svg'
import MosqueRear from '../../assets/figma/savings/dash-mosque-rear.svg'
import MosqueFront from '../../assets/figma/savings/dash-mosque-front.svg'
import Question from '../../assets/figma/savings/question.svg'
import Eye from '../../assets/figma/savings/eye.svg'
import PlusCircle from '../../assets/figma/savings/plus-circle.svg'
import ArrowsLeftRight from '../../assets/figma/savings/arrows-left-right.svg'
import ArrowFatLineDown from '../../assets/figma/savings/arrow-fat-line-down.svg'
import BannerSwoosh from '../../assets/figma/savings/banner-swoosh.svg'
import GoalShadow from '../../assets/figma/savings/goal-shadow.svg'
import GoalSeedling from '../../assets/figma/savings/goal-seedling.svg'
import GoalCoinRear from '../../assets/figma/savings/goal-coin-rear.svg'
import GoalCoinBase from '../../assets/figma/savings/goal-coin-base.svg'
import GoalCoinDiagonal from '../../assets/figma/savings/goal-coin-diagonal.svg'
import GoalCoinFront from '../../assets/figma/savings/goal-coin-front.svg'
import GoalSparkle from '../../assets/figma/savings/goal-sparkle.svg'
import StacksShadow from '../../assets/figma/savings/banner-goal/ground-shadow.svg'
import StacksArrow from '../../assets/figma/savings/banner-goal/growth-arrow.svg'
import StacksHigh from '../../assets/figma/savings/banner-goal/highest-stack.svg'
import StacksMiddle from '../../assets/figma/savings/banner-goal/middle-stack.svg'
import StacksLow from '../../assets/figma/savings/banner-goal/lowest-stack.svg'
import StacksFlag from '../../assets/figma/savings/banner-goal/goal-flag.svg'
import History from '../../assets/figma/savings/history.svg'
import CaretRight from '../../assets/figma/savings/caret-right.svg'
import TagHouseLine from '../../assets/figma/savings/tag-house-line.svg'

type Pot = {
  id: string
  name: string
  balance: number
  /** Only goals have one; Save Anytime has no target. */
  goal?: { category: GoalCategoryId; target: number }
}

type Props = {
  /** Across all pots; ₦0.00 until the first top up. */
  totalSaved: number
  totalProfit: number
  /** The figure beside total profit: this month's, or yesterday's. */
  profitBadge: { amount: number; label: string }
  /** Save Anytime first, then any goals, newest last. */
  pots: Pot[]
  onBack: () => void
  onOpenPot: (id: string) => void
  onCreateGoal: () => void
  /** Every pot's transactions, and statements. */
  onOpenHistory: () => void
  /** Money in the Parkway wallet that pays for a top up, and its account. */
  walletBalance: number
  walletAccount: string
  /**
   * Save Anytime only (goals off): its Top Up / Withdraw / Auto Save sit
   * here instead of on its own screen.
   */
  anytime: {
    autoSave: AutoSave | null
    onTopUp: (amount: number) => void
    onAutoSaveSetup: (plan: AutoSavePlanInput) => void
    onAutoSaveEdit: (plan: AutoSavePlanInput) => void
    onAutoSaveAction: (action: Exclude<AutoSaveAction, 'setup'>) => void
    /** A withdrawal with profit is waiting for the 1st–5th. */
    scheduledWithdrawal: { amount: number; at: Date } | null
    /** Delete it, confirmed: on to the PIN. */
    onDeleteSchedule: () => void
  }
  /** A confirmed withdrawal from one pot to the spending wallet, ready for the PIN: now, or scheduled with profit. */
  onWithdraw: (potId: string, amount: number, scheduledFor?: Date) => void
}

/** 500000 → "₦500k", 1500000 → "₦1.5m": the target beside a goal's balance. */
function shortNaira(n: number) {
  const trim = (v: number) => String(Math.round(v * 10) / 10)
  if (n >= 1_000_000_000) return `₦${trim(n / 1_000_000_000)}b`
  if (n >= 1_000_000) return `₦${trim(n / 1_000_000)}m`
  if (n >= 1_000) return `₦${trim(n / 1_000)}k`
  return `₦${Math.round(n)}`
}

/**
 * A goal's category on its card: Figma's HouseLine for Rent, and for the
 * others the category's own icon in the same amber.
 */
function CategoryTag({ category }: { category: GoalCategoryId }) {
  const c = GOAL_CATEGORIES.find((g) => g.id === category)
  if (!c) return null
  return (
    <span className="flex shrink-0 items-center gap-1 rounded-[6px] bg-[#FFF6E9] px-1.5 py-1">
      {category === 'rent' ? (
        <img src={TagHouseLine} alt="" className="size-3" />
      ) : (
        <span
          aria-hidden
          className="size-3 bg-[#C5811F]"
          // Quoted: small SVGs arrive as inlined data URLs.
          style={{ mask: `url("${c.icon}") center / contain no-repeat`, WebkitMask: `url("${c.icon}") center / contain no-repeat` }}
        />
      )}
      <span className="font-manrope font-medium text-[10px] leading-normal tracking-[-0.2px] text-[#C5811F] whitespace-nowrap">
        {c.label}
      </span>
    </span>
  )
}

/**
 * The buff banner with the coins and seedling: Create a Savings Goal
 * (Figma 37305:30664), or Automate your savings (38027:29898).
 */
function SavingsBanner({
  title,
  body,
  action,
  onAction,
  sparkleInset,
  wideButton = false,
  art = 'seedling',
}: {
  title: string
  body: string
  action: string
  onAction: () => void
  /** The sparkle sits differently in each. */
  sparkleInset: string
  /** 12px either side of the button's label instead of 8px. */
  wideButton?: boolean
  /** Coins and a seedling, or rising coin stacks to a flag (the top up banner, Figma 38144:15535). */
  art?: 'seedling' | 'stacks'
}) {
  return (
    <div className="relative h-[107px] w-full shrink-0 overflow-hidden rounded-[8px] bg-[#F9F1D2]">
      <div className="absolute left-[-61.21px] top-[-149.07px] flex h-[415.92px] w-[413.418px] items-center justify-center">
        <div className="relative h-[381.778px] w-[379px] flex-none" style={{ transform: 'rotate(-5.43deg)' }}>
          <div className="absolute inset-[0_-1.35%_0_0]">
            <img src={BannerSwoosh} alt="" className="block size-full max-w-none" />
          </div>
        </div>
      </div>
      {art === 'stacks' ? (
        <div className="absolute left-[198px] top-[-2px] h-[125px] w-[150px] overflow-hidden" aria-hidden>
          <Layer inset="72.25% 17.29% 19.25% 20.21%" src={StacksShadow} />
          <Layer inset="25.25% 41.46% 37.5% 18.13%" src={StacksArrow} bleed="-0.54% -0.41%" />
          <Layer inset="39.75% 25.83% 24% 55.83%" src={StacksHigh} bleed="-0.55% -0.91%" />
          <Layer inset="51.25% 44.38% 23% 37.29%" src={StacksMiddle} bleed="-0.78% -0.91%" />
          <Layer inset="61.75% 62.92% 22.25% 18.75%" src={StacksLow} bleed="-1.25% -0.91%" />
          <Layer inset="18.38% 23.96% 55.75% 63.54%" src={StacksFlag} bleed="-0.77% -1.33% 0 0" />
        </div>
      ) : (
        <div className="absolute left-[172px] top-[-16px] h-[150px] w-[180px]" aria-hidden>
          <div className="absolute left-[10px] top-0 h-[150px] w-[180px] overflow-hidden">
            <Layer inset="74.75% 24.38% 18.25% 43.54%" src={GoalShadow} />
            <Layer inset="28.5% 32.08% 29.25% 32.08%" src={GoalSeedling} bleed="-0.65% -0.64% -0.59% -0.64%" />
            <Layer inset="52.3% 36.17% 27.05% 47.41%" src={GoalCoinRear} bleed="-1.33% -1.4%" />
            <Layer inset="66.22% 46.11% 18.23% 27.98%" src={GoalCoinBase} bleed="0 -0.34% -1.77% -0.33%" />
            <Layer inset="54.02% 43.84% 22.99% 31.07%" src={GoalCoinDiagonal} bleed="-1.2% -0.91% -1.19% -0.92%" />
            <Layer inset="64.71% 30.12% 17.85% 45.98%" src={GoalCoinFront} bleed="-1.58% -0.96% -1.58% -0.95%" />
            <Layer inset={sparkleInset} src={GoalSparkle} bleed="-3.13% -3.45%" />
          </div>
        </div>
      )}
      <div className="absolute left-[15px] top-1/2 flex w-[193px] -translate-y-1/2 flex-col items-start gap-1.5">
        <p className="font-manrope font-extrabold text-[14px] leading-normal tracking-[-0.28px] text-parkway-grey01 whitespace-nowrap">
          {title}
        </p>
        <p className="font-manrope font-normal text-[9px] leading-normal text-parkway-grey01">{body}</p>
        <button
          type="button"
          onClick={onAction}
          className={`rounded-[6px] bg-parkway-tangerine01 py-1.5 font-manrope font-semibold text-[10px] leading-normal text-white active:scale-95 transition-transform ${
            wideButton ? 'px-3' : 'px-2'
          }`}
        >
          {action}
        </button>
      </div>
    </div>
  )
}

/** Mudarabah Savings Wallet (Figma 36879:20982 empty, 36879:22195 with pots and profit). */
export default function SavingsDashboard({
  totalSaved,
  totalProfit,
  profitBadge,
  pots,
  onBack,
  onOpenPot,
  onCreateGoal,
  onOpenHistory,
  walletBalance,
  walletAccount,
  anytime,
  onWithdraw,
}: Props) {
  const [hidden, setHidden] = useState(false)
  const [howOpen, setHowOpen] = useState(false)
  const [potInfoOpen, setPotInfoOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const toast = useToast()
  const soon = (what: string) => () => toast.show(`${what} isn’t part of this prototype yet`)
  const mask = (s: string) => (hidden ? '****' : s)

  const actions = [
    // Add a Goal starts a new pot, like the banner's Create a goal.
    { label: 'Add a Goal', icon: PlusCircle, onClick: onCreateGoal },
    { label: 'Move', icon: ArrowsLeftRight, onClick: soon('Moving money') },
    // Pick the pot to withdraw from: Save Anytime, or a goal that has met its target.
    { label: 'Withdraw', icon: ArrowFatLineDown, onClick: () => setWithdrawOpen(true) },
  ]

  // Goals off: Save Anytime is the only pot, so its own buttons are the dashboard's.
  const saveAnytime = pots.find((p) => !p.goal) ?? pots[0]
  const anytimeActions = usePotActions({
    id: saveAnytime.id,
    name: saveAnytime.name,
    balance: saveAnytime.balance,
    walletBalance,
    walletAccount,
    onTopUp: anytime.onTopUp,
    onWithdraw: (amount, scheduledFor) => onWithdraw(saveAnytime.id, amount, scheduledFor),
    scheduledWithdrawal: anytime.scheduledWithdrawal,
    onDeleteSchedule: anytime.onDeleteSchedule,
    autoSave: anytime.autoSave,
    onAutoSaveSetup: anytime.onAutoSaveSetup,
    onAutoSaveEdit: anytime.onAutoSaveEdit,
    onAutoSaveAction: anytime.onAutoSaveAction,
    className: 'w-full',
  })

  return (
    <div className="relative h-full w-full bg-parkway-grey06 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="relative h-[72px] shrink-0 border-b border-[#F5F5F5]">
        <SavingsHeaderArc />

        <button type="button" onClick={onBack} className="absolute left-[10px] top-[14px] flex items-center gap-[5px] active:opacity-70">
          <span className="flex size-7 items-center justify-center">
            <img src={BackArrow} alt="" className="size-5 rotate-90" />
          </span>
          <span className="font-manrope font-medium text-[14px] leading-[1.4] tracking-[-0.14px] text-parkway-grey09">
            Mudarabah Savings Wallet
          </span>
        </button>
        <button
          type="button"
          onClick={soon('Help')}
          className="absolute right-[18px] top-[14px] flex items-center gap-1 rounded-[24px] border border-[#F5F5F5] bg-parkway-grey06 px-2 py-1 active:scale-95 transition-transform"
        >
          <img src={HelpIcon} alt="" className="size-[19px]" />
          <span className="font-manrope font-bold text-[10px] text-parkway-grey01">Get Help</span>
        </button>
      </header>

      <div className="relative flex-1 min-h-0 overflow-y-auto hide-scrollbar">
        {/* Faint mosque behind the balance */}
        <div
          className="pointer-events-none absolute top-[4.58px] h-[165.417px] w-[241.763px] opacity-20"
          style={{ left: 'calc(50% - 127.34px)' }}
          aria-hidden
        >
          <div className="absolute left-[-0.16px] top-[0.42px] h-[165px] w-[247px] overflow-hidden">
            <Layer inset="11.32% 0.15% 0 4.7%" src={MosqueRear} />
            <Layer inset="31.13% 29.82% -12.88% 33.21%" src={MosqueFront} />
          </div>
        </div>

        <div className="relative mx-auto flex w-[345px] max-w-[calc(100%-28px)] flex-col items-center gap-[30px] pt-[31px] pb-6">
          {/* Balance */}
          <section className="flex flex-col items-center gap-1.5 rise-in">
            <div className="relative">
              <p className="font-manrope font-medium text-[13px] leading-[1.4] tracking-[-0.13px] text-parkway-grey09">Total Saved</p>
              <button
                type="button"
                aria-label="How Mudarabah savings works"
                onClick={() => setHowOpen(true)}
                className="absolute left-[calc(100%+6px)] top-px size-4 active:scale-90 transition-transform"
              >
                <img src={Question} alt="" className="size-4" />
              </button>
            </div>
            <div className="relative flex items-center gap-1.5">
              <span className="font-manrope font-bold text-[16px] tracking-[-0.48px] text-[#979797]">₦</span>
              <span className="font-display font-bold text-[36px] leading-[1.4] tracking-[-0.36px] text-black tabular-nums">
                {mask(naira(totalSaved))}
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
            {/* Total profit, then this month's or yesterday's: plain grey text
                until there is some (Figma 36879:20982), a green badge after (36879:22195). */}
            <div className={`flex items-start ${profitBadge.amount > 0 ? 'gap-2' : 'gap-3'}`}>
              <span className="rounded-[10px] bg-parkway-grey05 px-2 font-manrope text-[11px] leading-[22px] tracking-[-0.22px] text-parkway-grey01 whitespace-nowrap">
                <b className="font-bold">₦{mask(totalProfit.toLocaleString('en-NG', { maximumFractionDigits: 2 }))}</b>{' '}
                <span className="font-medium">total profit</span>
              </span>
              {profitBadge.amount > 0 ? (
                <span className="rounded-[10px] bg-[#EBFAE5] px-2 font-manrope text-[11px] leading-[22px] text-[#24753A] whitespace-nowrap">
                  <b className="font-bold">+₦{mask(profitBadge.amount.toLocaleString('en-NG', { maximumFractionDigits: 2 }))}</b>{' '}
                  <span className="font-medium">{profitBadge.label}</span>
                </span>
              ) : (
                <span className="font-manrope font-semibold text-[11px] leading-[22px] tracking-[-0.22px] text-[#868686] whitespace-nowrap">
                  ₦{mask(naira(profitBadge.amount))} {profitBadge.label}
                </span>
              )}
            </div>
          </section>

          {/* Add a Goal / Move / Withdraw, or with goals off Save Anytime's Top Up / Withdraw / Auto Save */}
          {GOALS_ENABLED ? (
            <div className="flex w-[295px] max-w-full gap-1.5 rise-in" style={{ ['--d' as string]: '60ms' }}>
              {actions.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  onClick={a.onClick}
                  className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[10px] bg-[#F2F2F2] py-[17px] active:scale-[0.97] active:bg-[#EAEAEA] transition-[transform,background-color]"
                >
                  <img src={a.icon} alt="" className="size-[18px]" />
                  <span className="font-manrope font-semibold text-[12px] leading-[1.415] text-black">{a.label}</span>
                </button>
              ))}
            </div>
          ) : (
            // Full width, as wide as the banner (Figma 36879:20982)
            <div className="w-full rise-in" style={{ ['--d' as string]: '60ms' }}>
              {anytimeActions.tiles}
            </div>
          )}

          {/* Create a Savings Goal; with goals off, the auto save banner (Figma 38027:29898), or a top up nudge once auto save is on */}
          <div className="w-full rise-in" style={{ ['--d' as string]: '120ms' }}>
            {GOALS_ENABLED ? (
              <SavingsBanner
                title="Create a Savings Goal"
                body="Add a new savings pot to save towards a target"
                action="Create a goal"
                onAction={onCreateGoal}
                sparkleInset="22% 68.96% 70% 25%"
              />
            ) : anytime.autoSave?.status === 'running' ? (
              // Auto save is on: nudge an extra top up instead. Cancelled or
              // paused, it's back to the auto save banner.
              <div key="topup" className="animate-soft-in">
                <SavingsBanner
                  title="Top up your savings, anytime"
                  body="Add extra money to your savings wallet on top of your auto save"
                  action="Top up now"
                  onAction={anytimeActions.openTopUp}
                  sparkleInset="22% 55.63% 70% 38.33%"
                  wideButton
                  art="stacks"
                />
              </div>
            ) : (
              <div key="autosave" className="animate-soft-in">
                <SavingsBanner
                  title="Automate your savings, anytime"
                  body="Automatically add money to your savings wallet"
                  action="Auto save now"
                  onAction={anytimeActions.openAutoSave}
                  sparkleInset="22% 55.63% 70% 38.33%"
                  wideButton
                />
              </div>
            )}
          </div>

          {/* Active pots */}
          <section className="flex w-full flex-col gap-4 rise-in" style={{ ['--d' as string]: '180ms' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <p className="font-manrope font-normal text-[11px] leading-normal text-[#5D5D5D]">ACTIVE POTS</p>
                {GOALS_ENABLED && (
                  <button
                    type="button"
                    aria-label="What is a pot?"
                    onClick={() => setPotInfoOpen(true)}
                    className="size-4 active:scale-90 transition-transform"
                  >
                    <img src={Question} alt="" className="size-4" />
                  </button>
                )}
              </div>
              <button type="button" onClick={onOpenHistory} className="flex items-center gap-1 active:opacity-60">
                <img src={History} alt="" className="size-[18px]" />
                <span className="font-manrope font-medium text-[14px] leading-normal tracking-[-0.14px] text-parkway-tangerine01">
                  History
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {pots.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenPot(p.id)}
                  // A goal made a moment ago settles into the list.
                  className={`flex w-full items-center justify-between rounded-[16px] border border-parkway-grey05 bg-white p-4 text-left active:scale-[0.99] transition-transform ${i > 0 ? 'animate-soft-in' : ''}`}
                >
                  <span className="flex min-w-0 flex-col gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-manrope font-medium text-[14px] leading-normal tracking-[-0.28px] text-parkway-grey09">
                        {p.name}
                      </span>
                      {p.goal && <CategoryTag category={p.goal.category} />}
                    </span>
                    <span className="flex min-w-0 items-center gap-2 whitespace-nowrap">
                      <span className="font-display font-bold text-[23px] leading-normal tracking-[0.23px] text-parkway-grey01 tabular-nums">
                        ₦{mask(naira(p.balance))}
                      </span>
                      {p.goal && (
                        <span className="truncate font-manrope font-medium text-[14px] leading-normal tracking-[-0.28px] text-[#868686]">
                          out of {shortNaira(p.goal.target)}
                        </span>
                      )}
                    </span>
                  </span>
                  <img src={CaretRight} alt="" className="size-[19px] shrink-0" />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <footer className="h-14 shrink-0 bg-parkway-grey06 pt-[15px]">
        <SavingsPartners />
      </footer>

      {toast.el}

      <HowSavingsWorksSheet open={howOpen} onClose={() => setHowOpen(false)} />
      <WhatIsAPotSheet open={potInfoOpen} onClose={() => setPotInfoOpen(false)} />
      {!GOALS_ENABLED && anytimeActions.sheets}

      <WithdrawSheet
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        // A goal's money is locked until it reaches its target.
        pots={pots.map((p) => ({ id: p.id, name: p.name, balance: p.balance, locked: !!p.goal && p.balance < p.goal.target }))}
        onConfirm={(potId, amount, scheduledFor) => {
          setWithdrawOpen(false)
          onWithdraw(potId, amount, scheduledFor)
        }}
      />
    </div>
  )
}
