import { useCallback, useEffect, useState, type ReactNode } from 'react'
import BottomSheet from '../BottomSheet'
import TopAlert from './TopAlert'
import { GoalConfirmBody } from './GoalConfirmSheet'
import { GoalCategoryStep, GoalFormOverlays, GoalTargetStep, useGoalForm } from './GoalForm'
import { AmountField, ConfirmView, GoBack, SheetButton, SheetHeader, short } from './SheetParts'
import { naira } from './SavingsUI'
import type { GoalPlan } from './goal'
import MoveDisc from '../../assets/figma/savings/move/move-disc.svg'
import PlusDisc from '../../assets/figma/savings/move/plus-disc.svg'
import CaretOrange from '../../assets/figma/savings/move/caret-orange.svg'
import CaretGrey from '../../assets/figma/savings/move/caret-grey.svg'
import Swap from '../../assets/figma/savings/move/swap.svg'
import WarningAmber from '../../assets/figma/savings/move/warning-amber.svg'
import ArrowCircleLeft from '../../assets/figma/savings/arrow-circle-left.svg'

export type MovePot = { id: string; name: string; balance: number }
export type MoveRequest = { fromId: string; toId: string; amount: number }

type Props = {
  open: boolean
  onClose: () => void
  /** Every pot, Save Anytime first. */
  pots: MovePot[]
  /** The pot the sheet opens with in From. */
  defaultFromId: string
  /** Checked and confirmed: on to the PIN. */
  onConfirm: (move: MoveRequest) => void
  /** A pot made from the "only one pot" prompt, confirmed: on to the PIN. */
  onCreatePot: (plan: GoalPlan) => void
}

type View = 'form' | 'pickFrom' | 'pickTo' | 'confirm' | 'pot1' | 'pot2' | 'potConfirm'

const EMPTY_POT = 'You cannot send from a pot that is empty'

/** The grey FROM / TO tag sitting on a card's top edge. */
function EdgeTag({ children }: { children: ReactNode }) {
  return (
    <span className="absolute left-4 top-[-8px] rounded-[4px] bg-[#F3F3F3] px-1.5 py-0.5 font-manrope font-medium text-[10px] leading-4 tracking-[-0.25px] text-[#6B7280]">
      {children}
    </span>
  )
}

/**
 * Move Money between pots (Figma 36905:24381 → 36905:24636 pick →
 * 36907:25063 → 36907:25725 amount → 36907:25936 check). From opens on
 * Save Anytime; To is picked. With only one pot, To is off and a note
 * offers Create New Pot (36975:14342), which runs Create a Pot in this same
 * sheet (37255:16260, 37259:17269, 37259:17500, 37259:17755, 37259:17949).
 * An empty From brings down the top warning (36975:17178).
 */
export default function MoveMoneySheet({ open, onClose, pots, defaultFromId, onConfirm, onCreatePot }: Props) {
  const [view, setView] = useState<View>('form')
  const [fromId, setFromId] = useState(defaultFromId)
  const [toId, setToId] = useState<string | null>(null)
  const [raw, setRaw] = useState('')
  const [alert, setAlert] = useState<{ text: string; id: number } | null>(null)
  const form = useGoalForm()

  const from = pots.find((p) => p.id === fromId) ?? pots[0]
  const to = pots.find((p) => p.id === toId) ?? null
  const onlyOne = pots.length < 2
  const amount = Number(raw) || 0
  const tooHigh = amount > (from?.balance ?? 0)
  const canProceed = !!to && amount > 0 && !tooHigh
  const remaining = (from?.balance ?? 0) - amount

  const warnEmpty = useCallback(() => setAlert({ text: EMPTY_POT, id: Date.now() }), [])
  const clearAlert = useCallback(() => setAlert(null), [])

  // Each opening starts afresh, From on its default pot.
  useEffect(() => {
    if (!open) return
    setView('form')
    setFromId(defaultFromId)
    setToId(null)
    setRaw('')
    setAlert(null)
    const start = pots.find((p) => p.id === defaultFromId)
    // Nothing to move: say so straight away (unless the only-one note is showing).
    if (start && start.balance <= 0 && pots.length > 1) {
      const t = window.setTimeout(warnEmpty, 340)
      return () => window.clearTimeout(t)
    }
  }, [open]) // only on opening: later balance changes shouldn't reset the form

  const pick = (which: 'from' | 'to', id: string) => {
    if (which === 'from') {
      setFromId(id)
      const p = pots.find((x) => x.id === id)
      if (p && p.balance <= 0) warnEmpty()
    } else setToId(id)
    setView('form')
  }

  const swap = () => {
    if (!to) return
    const next = to
    setToId(from.id)
    setFromId(next.id)
    if (next.balance <= 0) warnEmpty()
  }

  const openPicker = (which: 'from' | 'to') => {
    if (which === 'to' && onlyOne) return
    setView(which === 'from' ? 'pickFrom' : 'pickTo')
  }

  const startPot = () => {
    form.reset()
    setView('pot1')
  }

  // A tap on the dimmed area steps back a level before it closes the sheet.
  const onBackdrop = () => {
    if (view === 'pickFrom' || view === 'pickTo' || view === 'confirm') setView('form')
    else if (view === 'pot2') setView('pot1')
    else if (view === 'potConfirm') setView('pot2')
    else onClose()
  }

  const padding = view === 'form' && !onlyOne ? 'p-5' : view === 'confirm' || view === 'potConfirm' ? 'p-5' : 'px-5 pt-5 pb-10'
  const pickList = view === 'pickFrom' ? pots.filter((p) => p.id !== toId) : pots.filter((p) => p.id !== fromId)

  return (
    <>
      <BottomSheet open={open} onClose={onBackdrop} showGrabber={false} padding={padding}>
        <div key={view} className="min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar animate-soft-in">
          {view === 'form' && from && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-8">
                <SheetHeader icon={MoveDisc} title="Move Money" subtitle="Transfer between your pots" onClose={onClose} />

                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-4">
                    <p className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.28px] text-[#313131]">Active Pots</p>

                    <div className="flex flex-col">
                      {/* From */}
                      <button
                        type="button"
                        onClick={() => openPicker('from')}
                        className={`relative flex w-full items-center justify-between rounded-[12px] border border-parkway-grey05 bg-white px-4 text-left active:bg-parkway-grey06 ${
                          onlyOne ? 'py-3' : 'py-4'
                        }`}
                      >
                        <EdgeTag>FROM</EdgeTag>
                        <span className="flex flex-col gap-2">
                          <span className="font-manrope font-medium text-[12px] leading-normal tracking-[-0.24px] text-parkway-grey09">{from.name}</span>
                          <span className="font-display font-bold text-[18px] leading-normal tracking-[0.18px] text-parkway-grey01 tabular-nums">
                            ₦{naira(from.balance)}
                          </span>
                        </span>
                        <img src={CaretOrange} alt="" className="size-4 rotate-90" />
                      </button>

                      {/* Swap, centred in the gap between the cards */}
                      <div className="relative z-10 h-4">
                        <button
                          type="button"
                          aria-label="Swap From and To"
                          disabled={!to}
                          onClick={swap}
                          className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6E6E6] bg-white transition-transform active:scale-90 disabled:cursor-default"
                        >
                          <img src={Swap} alt="" className="size-4 rotate-90" />
                        </button>
                      </div>

                      {/* To */}
                      <button
                        type="button"
                        aria-disabled={onlyOne}
                        onClick={() => openPicker('to')}
                        className={`relative flex w-full items-center justify-between border border-parkway-grey05 p-4 text-left ${
                          onlyOne ? 'cursor-default rounded-[16px] bg-[#F6F6F6]' : 'rounded-[12px] bg-white active:bg-parkway-grey06'
                        }`}
                      >
                        <EdgeTag>TO</EdgeTag>
                        {to ? (
                          <span key={to.id} className="flex flex-col gap-2 animate-soft-in">
                            <span className="font-manrope font-medium text-[12px] leading-normal tracking-[-0.24px] text-parkway-grey09">{to.name}</span>
                            <span className="font-display font-bold text-[18px] leading-normal tracking-[0.18px] text-parkway-grey01 tabular-nums">
                              ₦{naira(to.balance)}
                            </span>
                          </span>
                        ) : (
                          <span className="font-manrope font-medium text-[12px] leading-normal tracking-[-0.24px] text-parkway-grey09">Select</span>
                        )}
                        <img src={onlyOne ? CaretGrey : CaretOrange} alt="" className="size-4 rotate-90" />
                      </button>

                      {onlyOne && (
                        <div className="mt-4 flex items-start gap-1.5 rounded-[8px] bg-[rgba(255,199,0,0.1)] p-3">
                          <img src={WarningAmber} alt="" className="size-[18px] shrink-0" />
                          <div className="flex flex-col items-start gap-[17px] font-manrope text-[12px] leading-[1.415] text-[#AA8500]">
                            <p className="font-medium">You only have one (1) pot available. Create another to be able to move money between them.</p>
                            <button type="button" onClick={startPot} className="font-bold underline decoration-[10%] underline-offset-2 active:opacity-60">
                              Create New Pot
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {!onlyOne && (
                    <AmountField
                      id="move-amount"
                      raw={raw}
                      onRaw={setRaw}
                      balance={from.balance}
                      fillLabel="Send All"
                      afterLabel="Available Balance After Transfer"
                      overMessage={`Amount is more than your ${from.name} balance`}
                      onEmpty={warnEmpty}
                    />
                  )}
                </div>
              </div>

              {!onlyOne && (
                <SheetButton
                  enabled={canProceed}
                  label="Proceed"
                  onClick={() => (from.balance <= 0 ? warnEmpty() : setView('confirm'))}
                />
              )}
            </div>
          )}

          {(view === 'pickFrom' || view === 'pickTo') && (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-4">
                <GoBack onClick={() => setView('form')} />
                <h2 className="font-display font-medium text-[20px] leading-normal text-parkway-grey01">Select from Pots</h2>
              </div>
              <div className="flex flex-col gap-2">
                {pickList.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => pick(view === 'pickFrom' ? 'from' : 'to', p.id)}
                    className="flex w-full flex-col items-start gap-2 rounded-[12px] border border-parkway-grey05 bg-white px-4 py-3 text-left active:bg-parkway-grey06"
                  >
                    <span className="font-manrope font-medium text-[13px] leading-normal tracking-[-0.26px] text-[#868686]">{p.name}</span>
                    <span className="font-display font-bold text-[18px] leading-normal tracking-[0.18px] text-parkway-grey01 tabular-nums">₦{naira(p.balance)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {view === 'confirm' && from && to && (
            <ConfirmView
              amount={amount}
              rows={[
                ['Amount', short(amount)],
                ['From', from.name],
                ['Remaining Bal. After', short(remaining)],
                ['To', to.name],
              ]}
              action="Move Money"
              onBack={() => setView('form')}
              onConfirm={() => onConfirm({ fromId: from.id, toId: to.id, amount })}
            />
          )}

          {view === 'pot1' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-8">
                <SheetHeader icon={PlusDisc} title="Create a Pot" subtitle="Add a new pot" onClose={onClose} />
                <GoalCategoryStep form={form} sheet />
              </div>
              <SheetButton enabled={form.stepOneDone} label="Next" onClick={() => setView('pot2')} />
            </div>
          )}

          {view === 'pot2' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-8">
                <SheetHeader icon={PlusDisc} title="Create a Pot" subtitle="Add a new pot" onClose={onClose} />
                <div className="flex flex-col gap-4">
                  <button type="button" aria-label="Back" onClick={() => setView('pot1')} className="size-5 self-start active:scale-90 transition-transform">
                    <img src={ArrowCircleLeft} alt="" className="size-5" />
                  </button>
                  <h3 className="font-manrope font-bold text-[18px] leading-normal tracking-[-0.36px] text-black">Set your Target</h3>
                  <GoalTargetStep form={form} />
                </div>
              </div>
              <SheetButton enabled={form.stepTwoDone} label="Next" onClick={() => setView('potConfirm')} />
            </div>
          )}

          {view === 'potConfirm' && form.plan && <GoalConfirmBody plan={form.plan} onProceed={() => form.plan && onCreatePot(form.plan)} />}
        </div>
      </BottomSheet>

      {/* Beside the sheet so they cover it, not sit inside it */}
      <GoalFormOverlays form={form} />
      <TopAlert alert={alert} onDone={clearAlert} />
    </>
  )
}
