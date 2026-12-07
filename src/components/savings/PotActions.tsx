import { useState, type ReactNode } from 'react'
import TopUpSheet from './TopUpSheet'
import WithdrawSheet from './WithdrawSheet'
import AutoSaveSheet from './AutoSaveSheet'
import AutoSaveStatusSheet from './AutoSaveStatusSheet'
import type { AutoSave, AutoSaveAction, AutoSavePlanInput } from './autoSave'
import BottomSheet from '../BottomSheet'
import CreatedMark from '../CreatedMark'
import PauseIcon from '../../assets/figma/savings/autosave/pause.svg'
import PlusCircle from '../../assets/figma/savings/plus-circle.svg'
import ArrowsLeftRight from '../../assets/figma/savings/arrows-left-right.svg'
import ArrowFatLineDown from '../../assets/figma/savings/arrow-fat-line-down.svg'
import Refresh from '../../assets/figma/savings/refresh.svg'

type Props = {
  /** The pot the buttons act on. */
  id: string
  name: string
  balance: number
  /** A goal has only Top Up and Auto Save; its auto save stops by its target date. */
  goal?: { targetDate: Date }
  walletBalance: number
  walletAccount: string
  /** A confirmed top up, ready for the PIN. */
  onTopUp: (amount: number) => void
  /** A confirmed withdrawal to the spending wallet, ready for the PIN. */
  onWithdraw: (amount: number) => void
  /** Set when there's another pot to move to: adds Move, which the caller opens. */
  onMoveTap?: () => void
  /** This pot's auto save: null when there's none yet. */
  autoSave: AutoSave | null
  /** A new auto save, checked: on to the PIN. */
  onAutoSaveSetup: (plan: AutoSavePlanInput) => void
  /** An edit to the auto save, checked: saved straight away. */
  onAutoSaveEdit: (plan: AutoSavePlanInput) => void
  /** Pause, resume or cancel, confirmed: on to the PIN. */
  onAutoSaveAction: (action: Exclude<AutoSaveAction, 'setup'>) => void
  /** The row's width and padding where it sits. */
  className?: string
}

type PotActionsUI = {
  /** The row of buttons, for the layout. */
  tiles: ReactNode
  /** Their sheets, for the screen's root (outside any scrolling or animated box, so they cover the screen). */
  sheets: ReactNode
  /** What Top Up and Auto Save do, for other ways in (the dashboard banner). */
  openTopUp: () => void
  openAutoSave: () => void
}

/**
 * A pot's buttons (Top Up / Move / Withdraw / Auto Save) and the sheets
 * they open: on the pot's own screen, and on the savings dashboard when
 * Save Anytime is the only pot.
 */
export function usePotActions({
  id,
  name,
  balance,
  goal,
  walletBalance,
  walletAccount,
  onTopUp,
  onWithdraw,
  onMoveTap,
  autoSave,
  onAutoSaveSetup,
  onAutoSaveEdit,
  onAutoSaveAction,
  className = 'w-full px-5',
}: Props): PotActionsUI {
  const [topUpOpen, setTopUpOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  // Auto save: the set-up / edit form, the status sheet, and the edit's "done".
  const [autoFormOpen, setAutoFormOpen] = useState(false)
  const [autoStatusOpen, setAutoStatusOpen] = useState(false)
  const [editDoneOpen, setEditDoneOpen] = useState(false)

  const topUp = { label: 'Top Up', icon: PlusCircle, iconSize: 18, onClick: () => setTopUpOpen(true) }
  // With one: its status. Without: set one up.
  const openAutoSave = () => (autoSave ? setAutoStatusOpen(true) : setAutoFormOpen(true))
  const autoSaveTile = { label: 'Auto Save', icon: Refresh, iconSize: 16, onClick: openAutoSave }
  const actions = goal
    ? [topUp, autoSaveTile]
    : [
        topUp,
        ...(onMoveTap ? [{ label: 'Move', icon: ArrowsLeftRight, iconSize: 18, onClick: onMoveTap }] : []),
        { label: 'Withdraw', icon: ArrowFatLineDown, iconSize: 18, onClick: () => setWithdrawOpen(true) },
        autoSaveTile,
      ]

  const tiles = (
    <>
      {/* Top Up / Move / Withdraw / Auto Save, or a goal's Top Up / Auto Save in one row */}
      <div className={`grid gap-1.5 ${actions.length === 3 ? 'grid-cols-3' : 'grid-cols-2'} ${className}`}>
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
    </>
  )

  const sheets = (
    <>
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

      <AutoSaveSheet
        open={autoFormOpen}
        onClose={() => setAutoFormOpen(false)}
        potName={name}
        editing={autoSave}
        latestEnd={goal?.targetDate}
        onConfirm={(plan) => {
          setAutoFormOpen(false)
          if (autoSave) {
            onAutoSaveEdit(plan)
            window.setTimeout(() => setEditDoneOpen(true), 320)
          } else onAutoSaveSetup(plan)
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
            onAutoSaveAction(action)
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
  )

  return { tiles, sheets, openTopUp: () => setTopUpOpen(true), openAutoSave }
}
