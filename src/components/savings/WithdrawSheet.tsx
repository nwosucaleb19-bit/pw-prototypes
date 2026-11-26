import { useCallback, useEffect, useState } from 'react'
import BottomSheet from '../BottomSheet'
import Collapse from '../motion/Collapse'
import TopAlert from './TopAlert'
import { AmountField, ConfirmView, GoBack, SheetButton, SheetHeader, short } from './SheetParts'
import { naira } from './SavingsUI'
import WithdrawDisc from '../../assets/figma/savings/move/withdraw-disc.svg'
import CaretDown from '../../assets/figma/savings/caret-down.svg'

export type WithdrawPot = {
  id: string
  name: string
  balance: number
  /** A goal whose target isn't met yet: its money stays put. */
  locked?: boolean
}

type Props = {
  open: boolean
  onClose: () => void
  /** The pots to withdraw from (only Save Anytime, and goals that have met their target, can). */
  pots: WithdrawPot[]
  /**
   * Set from a pot's own dashboard: that pot, shown not picked (Figma
   * 36975:18133). Unset, from the main dashboard: Select from Pot first
   * (37209:22815).
   */
  fixedPotId?: string
  /** Checked and confirmed: on to the PIN. */
  onConfirm: (potId: string, amount: number) => void
}

const EMPTY = 'You cannot withdraw from an empty pot'
const LOCKED = 'You cannot withdraw from this pot until target is met'

/**
 * Withdraw savings to the spending wallet: pick the pot (from the main
 * dashboard, 37209:22815 → 37209:23091 → 37209:23363), the amount
 * (37209:23635), then the check (37209:23907 / 36975:18510). A goal short
 * of its target (37209:24633) or an empty pot (37491:17634) can't be picked.
 */
export default function WithdrawSheet({ open, onClose, pots, fixedPotId, onConfirm }: Props) {
  const [view, setView] = useState<'form' | 'pick' | 'confirm'>('form')
  const [potId, setPotId] = useState<string | null>(fixedPotId ?? null)
  const [raw, setRaw] = useState('')
  const [alert, setAlert] = useState<{ text: string; id: number } | null>(null)

  const pot = pots.find((p) => p.id === potId) ?? null
  const amount = Number(raw) || 0
  const canProceed = !!pot && amount > 0 && amount <= pot.balance
  const remaining = (pot?.balance ?? 0) - amount

  const warn = useCallback((text: string) => setAlert({ text, id: Date.now() }), [])
  const clearAlert = useCallback(() => setAlert(null), [])

  // Each opening starts afresh.
  useEffect(() => {
    if (!open) return
    setView('form')
    setPotId(fixedPotId ?? null)
    setRaw('')
    setAlert(null)
  }, [open, fixedPotId])

  const pick = (p: WithdrawPot) => {
    if (p.locked) return warn(LOCKED)
    if (p.balance <= 0) return warn(EMPTY)
    if (p.id !== potId) setRaw('')
    setPotId(p.id)
    setView('form')
  }

  const onBackdrop = () => (view === 'form' ? onClose() : setView('form'))

  return (
    <>
      <BottomSheet open={open} onClose={onBackdrop} showGrabber={false} padding={view === 'pick' ? 'px-5 pt-5 pb-10' : 'p-5'}>
        <div key={view} className="min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar animate-soft-in">
          {view === 'form' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-8">
                <SheetHeader icon={WithdrawDisc} title="Withdraw" subtitle="Withdraw savings to your spending wallet" onClose={onClose} />
                <div className="flex flex-col">
                  {fixedPotId ? (
                    <div className="flex flex-col gap-1.5">
                      <p className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01">Pot</p>
                      {/* The pot is the one this dashboard belongs to: shown, not picked. */}
                      <p className="rounded-[4px] border border-parkway-grey04 bg-[#F7F7F7] px-4 py-[14px] font-manrope font-semibold text-[12px] leading-[1.415] tracking-[-0.24px] text-parkway-grey01 tabular-nums">
                        {pot ? `${pot.name} - ₦${naira(pot.balance)}` : ''}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      <p className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01">Select from Pot</p>
                      <button
                        type="button"
                        onClick={() => setView('pick')}
                        className="flex w-full items-center justify-between rounded-[4px] border border-parkway-grey04 px-4 py-[14px] text-left transition-colors active:bg-parkway-grey06"
                      >
                        {pot ? (
                          <span key={pot.id} className="font-manrope font-semibold text-[12px] leading-[1.415] tracking-[-0.24px] text-parkway-grey01 tabular-nums animate-soft-in">
                            {pot.name} - ₦{naira(pot.balance)}
                          </span>
                        ) : (
                          <span className="font-manrope font-medium text-[12px] leading-[1.415] text-[#C6C6C6]">Select Pot</span>
                        )}
                        <img src={CaretDown} alt="" className="size-4 shrink-0" />
                      </button>
                    </div>
                  )}

                  {/* The amount appears once there's a pot to take it from. */}
                  <Collapse open={!!pot} duration={280}>
                    {pot && (
                      <div className="pt-5">
                        <AmountField
                          id="withdraw-amount"
                          raw={raw}
                          onRaw={setRaw}
                          balance={pot.balance}
                          fillLabel="Select All"
                          afterLabel="Available Balance After Withdrawal"
                          overMessage={`Amount is more than your ${pot.name} balance`}
                          onEmpty={() => warn(EMPTY)}
                        />
                      </div>
                    )}
                  </Collapse>
                </div>
              </div>
              <SheetButton enabled={canProceed} label="Proceed" onClick={() => setView('confirm')} />
            </div>
          )}

          {view === 'pick' && (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-4">
                <GoBack onClick={() => setView('form')} />
                <h2 className="font-display font-medium text-[20px] leading-normal text-parkway-grey01">Select from Pots</h2>
              </div>
              <div className="flex flex-col gap-4">
                <p className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.28px] text-[#313131]">Active Pots</p>
                <div className="flex flex-col gap-2">
                  {pots.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      // Locked goals look set aside (Figma 37209:24457); a tap says why.
                      aria-disabled={p.locked}
                      onClick={() => pick(p)}
                      className={`flex w-full flex-col items-start gap-2 border border-parkway-grey05 p-4 text-left transition-colors ${
                        p.locked ? 'rounded-[12px] bg-[#F6F6F6]' : 'rounded-[16px] bg-white active:bg-parkway-grey06'
                      } ${p.id === potId ? 'border-parkway-tangerine01/40' : ''}`}
                    >
                      <span className="font-manrope font-medium text-[12px] leading-normal tracking-[-0.24px] text-parkway-grey09">{p.name}</span>
                      <span className="font-display font-bold text-[18px] leading-normal tracking-[0.18px] text-parkway-grey01 tabular-nums">₦{naira(p.balance)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {view === 'confirm' && pot && (
            <ConfirmView
              amount={amount}
              rows={
                fixedPotId
                  ? [
                      ['Amount Withdraw', short(amount)],
                      ['Pot', pot.name],
                      ['Remaining Bal. After', short(remaining)],
                    ]
                  : [
                      ['Amount', short(amount)],
                      ['From', pot.name],
                      ['Remaining Bal. After', short(remaining)],
                    ]
              }
              action="Withdraw"
              onBack={() => setView('form')}
              onConfirm={() => onConfirm(pot.id, amount)}
            />
          )}
        </div>
      </BottomSheet>
      <TopAlert alert={alert} onDone={clearAlert} />
    </>
  )
}
