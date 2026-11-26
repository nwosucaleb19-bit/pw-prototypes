import { useEffect, useRef, useState } from 'react'
import BottomSheet from '../BottomSheet'
import AmountPresets from '../AmountPresets'
import Collapse from '../motion/Collapse'
import { naira } from './SavingsUI'
import TopUpPlus from '../../assets/figma/savings/topup-plus.svg'
import CloseCircle from '../../assets/figma/savings/close-circle.svg'
import CaretDown from '../../assets/figma/savings/caret-down.svg'
import ParkwayLogo from '../../assets/figma/logo-parkway-wallet.png'
import LinkedBank from '../../assets/figma/savings/linked-bank.svg'
import CaretRightDark from '../../assets/figma/savings/caret-right-dark.svg'
import ArrowCircleLeft from '../../assets/figma/savings/arrow-circle-left.svg'
import NoAccountsBank from '../../assets/figma/savings/no-accounts-bank.svg'
import IconWarning from '../../assets/figma/icon-warning-circle.svg'
import CaretLeftDark from '../../assets/figma/savings/caret-left-dark.svg'

type Props = {
  open: boolean
  onClose: () => void
  /** Money in the Parkway wallet that pays for the top up. */
  walletBalance: number
  walletAccount: string
  /** Confirmed: on to the PIN. */
  onConfirm: (amount: number) => void
}

/** Deposits below this aren't accepted (from "How Mudarabah Savings Works"). */
export const MIN_TOP_UP = 100
const PRESETS = [100, 200, 500, 1000, 2000, 5000]

type View = 'form' | 'source' | 'linked' | 'confirm'

/** Digits and one decimal point, two places at most, no leading zeros. */
function cleanAmount(v: string) {
  let s = v.replace(/[^0-9.]/g, '')
  const dot = s.indexOf('.')
  if (dot >= 0) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '').slice(0, 2)
  s = s.replace(/^0+(?=\d)/, '')
  if (s.startsWith('.')) s = '0' + s
  return s.slice(0, 12)
}

const withCommas = (raw: string) => {
  if (!raw) return ''
  const [i, d] = raw.split('.')
  const int = (i || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return d === undefined ? int : `${int}.${d}`
}

/** The Parkway logo, cropped from its wordmark, in a white disc. */
function ParkwayDisc() {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-[32px] border border-parkway-grey04 bg-white p-2">
      <span className="relative h-[19px] w-4 overflow-hidden">
        <img src={ParkwayLogo} alt="" className="absolute left-[-613.33%] top-0 h-[100.68%] w-[713.67%] max-w-none" />
      </span>
    </span>
  )
}

/**
 * Top Up Savings (Figma 36879:23167 empty, 36879:23357 filled), the funding
 * account picker (37340:15570) with its empty linked accounts (37252:15549),
 * and the check before paying (36879:24073). One sheet; its content changes.
 */
export default function TopUpSheet({ open, onClose, walletBalance, walletAccount, onConfirm }: Props) {
  const [view, setView] = useState<View>('form')
  const [raw, setRaw] = useState('')
  // The amount pill that's on; typing turns it off.
  const [picked, setPicked] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Each opening starts afresh.
  useEffect(() => {
    if (!open) return
    setView('form')
    setRaw('')
    setPicked(null)
  }, [open])

  const amount = Number(raw) || 0
  const tooLow = amount > 0 && amount < MIN_TOP_UP
  const tooHigh = amount > walletBalance
  const canProceed = amount >= MIN_TOP_UP && !tooHigh
  const error = tooHigh
    ? 'Amount is more than your wallet balance'
    : tooLow
      ? `The minimum top up is ₦${MIN_TOP_UP}`
      : ''
  const [shownError, setShownError] = useState('')
  useEffect(() => {
    if (error) setShownError(error)
  }, [error])

  // A tap on the dimmed area steps back a level before it closes the sheet.
  const onBackdrop = () => {
    if (view === 'source' || view === 'confirm') setView('form')
    else if (view === 'linked') setView('source')
    else onClose()
  }

  const padding = view === 'form' ? 'p-5 pb-8' : view === 'linked' ? 'px-5 pt-5 pb-[120px]' : view === 'source' ? 'px-5 pt-5 pb-10' : 'p-5 pb-8'

  return (
    <BottomSheet open={open} onClose={onBackdrop} showGrabber={false} padding={padding}>
      <div key={view} className="animate-soft-in">
        {view === 'form' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-8">
              <div className="flex items-start gap-1.5">
                <div className="flex flex-1 flex-col items-start gap-1.5">
                  <img src={TopUpPlus} alt="" className="size-[30px]" />
                  <h2 className="font-display font-medium text-[20px] leading-normal text-parkway-grey01">Top Up Savings</h2>
                  <p className="font-manrope font-normal text-[12px] leading-normal text-[#868686]">Make quick top ups for your saving pot</p>
                </div>
                <button type="button" aria-label="Close" onClick={onClose} className="size-5 shrink-0 active:scale-90 transition-transform">
                  <img src={CloseCircle} alt="" className="size-5" />
                </button>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col">
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="topup-amount" className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01">
                        Amount
                      </label>
                      <p className="flex gap-1 font-manrope text-[10px] leading-[1.415] whitespace-nowrap">
                        <span className="font-normal text-[#808080]">Wallet balance :</span>
                        <span className="font-semibold text-parkway-grey01">₦{naira(walletBalance)}</span>
                      </p>
                    </div>
                    <div
                      className="flex items-center gap-2.5 rounded-[4px] border px-4 py-[14px] transition-colors focus-within:border-parkway-tangerine01/60"
                      style={{ borderColor: error ? '#FC5555' : undefined }}
                      onClick={() => inputRef.current?.focus()}
                    >
                      <span className="font-manrope font-semibold text-[14px] leading-[1.415] text-parkway-grey01">₦</span>
                      <input
                        ref={inputRef}
                        id="topup-amount"
                        inputMode="decimal"
                        autoComplete="off"
                        enterKeyHint="done"
                        value={withCommas(raw)}
                        onChange={(e) => {
                          setRaw(cleanAmount(e.target.value))
                          setPicked(null)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur()
                        }}
                        placeholder="5,000.00"
                        aria-invalid={!!error}
                        className="min-w-0 flex-1 bg-transparent font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01 caret-parkway-tangerine01 outline-none placeholder:font-normal placeholder:text-[#A5A5A5] tabular-nums"
                      />
                    </div>
                    {/* Its gap lives inside, so a closed error adds no space above the pills. */}
                    <Collapse open={!!error} duration={240}>
                      <p className="pt-2 font-manrope font-medium text-[11px] text-[#D94141]" aria-live="polite">
                        {shownError}
                      </p>
                    </Collapse>
                  </div>

                  <AmountPresets
                    presets={PRESETS}
                    size="large"
                    selected={picked}
                    onPick={(p) => {
                      setRaw(`${p}.00`)
                      setPicked(p)
                    }}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <p className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01">How do you want to pay?</p>
                  <button
                    type="button"
                    onClick={() => setView('source')}
                    className="flex items-center justify-between rounded-[4px] border border-parkway-grey04 px-4 py-[14px] active:bg-parkway-grey06"
                  >
                    <span className="font-manrope font-medium text-[12px] leading-[1.415] text-[#212529]">Parkway Wallet - {walletAccount}</span>
                    <img src={CaretDown} alt="" className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-disabled={!canProceed}
              onClick={() => canProceed && setView('confirm')}
              className="h-14 w-full rounded-[8px] font-manrope font-semibold text-[14px] leading-none tracking-[-0.28px] transition-colors duration-200 active:scale-[0.98]"
              style={{ background: canProceed ? '#F9956B' : '#EFEFEF', color: canProceed ? '#FFFFFF' : '#B2B2B2' }}
            >
              Proceed
            </button>
          </div>
        )}

        {view === 'source' && (
          <div className="flex flex-col items-center gap-4">
            <h2 className="w-[307px] text-center font-display font-normal text-[20px] leading-normal text-parkway-grey01">
              Select Funding Account
            </h2>
            <div className="flex w-full flex-col gap-[14px]">
              <button
                type="button"
                onClick={() => setView('form')}
                className="flex w-full items-center gap-4 rounded-[8px] border border-[#EDEEF2] bg-white px-4 py-3 text-left active:bg-parkway-grey06"
              >
                <ParkwayDisc />
                <span className="flex flex-col gap-1 font-manrope font-medium text-[14px] leading-5 tracking-[-0.25px]">
                  <span className="text-parkway-grey01">From Parkway Wallet</span>
                  <span className="text-parkway-grey02">{walletAccount}</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setView('linked')}
                className="flex w-full items-center justify-between rounded-[8px] border border-[#EDEEF2] bg-white px-4 py-3 text-left active:bg-parkway-grey06"
              >
                <span className="flex items-center gap-4">
                  <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#EAF5E6]">
                    <img src={LinkedBank} alt="" className="size-6" />
                  </span>
                  <span className="font-manrope font-medium text-[14px] leading-5 tracking-[-0.25px] text-parkway-grey01">From Linked Accounts</span>
                </span>
                <img src={CaretRightDark} alt="" className="size-6" />
              </button>
            </div>
          </div>
        )}

        {view === 'linked' && (
          <div className="flex flex-col items-center gap-10">
            <div className="flex w-full items-center gap-8">
              <button type="button" aria-label="Back" onClick={() => setView('source')} className="size-7 shrink-0 active:scale-90 transition-transform">
                <img src={ArrowCircleLeft} alt="" className="size-7" />
              </button>
              <h2 className="font-display font-normal text-[20px] leading-normal text-parkway-grey01 whitespace-nowrap">Select Funding Account</h2>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="flex rounded-[24px] bg-[#F9F1D2] p-1.5">
                <img src={NoAccountsBank} alt="" className="size-6" />
              </span>
              <div className="flex flex-col items-center text-center">
                <p className="font-manrope font-extrabold text-[18px] leading-normal text-parkway-grey01">No Accounts Linked</p>
                <p className="w-[181px] font-manrope font-normal text-[14px] leading-5 text-[#808080]">
                  Link to access all your bank accounts in one place
                </p>
              </div>
            </div>
          </div>
        )}

        {view === 'confirm' && (
          <div className="relative flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => setView('form')}
              className="absolute left-0 top-0 flex items-center gap-0.5 active:opacity-60"
            >
              <img src={CaretLeftDark} alt="" className="size-[18px]" />
              <span className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.14px] text-parkway-grey10">Go Back</span>
            </button>
            <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#F9F1D2] p-[5.455px]">
              <span className="relative size-full">
                <img src={IconWarning} alt="" className="absolute left-[9.37%] top-[9.37%] size-[81.26%]" />
              </span>
            </span>
            <div className="flex flex-col items-center gap-1 text-center">
              <p className="w-[307px] font-display font-bold text-[30px] leading-normal tracking-[-1.5px] text-parkway-grey01 tabular-nums">
                ₦ {naira(amount)}
              </p>
              <p className="w-[307px] font-manrope font-normal text-[12px] leading-normal text-[#808080]">
                Kindly double-check the details below before confirming your payment
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 rounded-[8px] border border-[#F5F5F5] bg-[#FCF8E8] px-4 py-[18px]">
              <div className="flex items-center justify-between">
                <span className="font-manrope font-medium text-[14px] text-[#727272]">Amount</span>
                <span className="font-manrope font-bold text-[14px] uppercase text-parkway-grey01 tabular-nums">
                  ₦{amount.toLocaleString('en-NG', { maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-manrope font-medium text-[14px] text-[#727272]">Payment Method</span>
                <span className="font-manrope font-bold text-[14px] text-parkway-grey01">Parkway Wallet</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onConfirm(amount)}
              className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
            >
              Top Up Savings
            </button>
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
