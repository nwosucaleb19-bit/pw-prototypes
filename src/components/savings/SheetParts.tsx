import type { ReactNode } from 'react'
import Collapse from '../motion/Collapse'
import { cleanAmount, withCommas } from './GoalForm'
import CloseCircle from '../../assets/figma/savings/close-circle.svg'
import CaretLeftDark from '../../assets/figma/savings/caret-left-dark.svg'
import WarningGreen from '../../assets/figma/savings/move/warning-green.svg'
import IconWarning from '../../assets/figma/icon-warning-circle.svg'
import { SavingsPartners, naira } from './SavingsUI'

/*
 * Pieces shared by the savings action sheets (Move Money, Withdraw): the
 * icon-title-close header, Go Back, the full-width button, the amount field
 * with its quick-fill chip and the green "after" strip, and the check page.
 */

/** 15000 → "₦15,000", 15000.5 → "₦15,000.5": the designs' short amounts. */
export const short = (n: number) => `₦${n.toLocaleString('en-NG', { maximumFractionDigits: 2 })}`

export function SheetHeader({
  icon,
  title,
  subtitle,
  onClose,
}: {
  /** A 30px disc: an image, or a composed one. */
  icon: string | ReactNode
  title: string
  subtitle?: string
  onClose: () => void
}) {
  return (
    <div className="flex items-start gap-1.5">
      <div className="flex flex-1 flex-col items-start gap-1.5">
        {typeof icon === 'string' ? <img src={icon} alt="" className="size-[30px]" /> : icon}
        <h2 className="font-display font-medium text-[20px] leading-normal text-parkway-grey01">{title}</h2>
        {subtitle && <p className="font-manrope font-normal text-[12px] leading-normal text-[#868686]">{subtitle}</p>}
      </div>
      <button type="button" aria-label="Close" onClick={onClose} className="size-5 shrink-0 active:scale-90 transition-transform">
        <img src={CloseCircle} alt="" className="size-5" />
      </button>
    </div>
  )
}

export function GoBack({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-0.5 self-start active:opacity-60">
      <img src={CaretLeftDark} alt="" className="size-[18px]" />
      <span className="font-manrope font-semibold text-[14px] leading-normal tracking-[-0.14px] text-parkway-grey10">Go Back</span>
    </button>
  )
}

export function SheetButton({ enabled, label, onClick }: { enabled: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-disabled={!enabled}
      onClick={() => enabled && onClick()}
      className="h-14 w-full shrink-0 rounded-[8px] border-[0.74px] border-white/40 font-manrope font-semibold text-[14px] leading-none tracking-[-0.28px] transition-colors duration-200 active:scale-[0.98]"
      style={{ background: enabled ? '#F9956B' : '#EFEFEF', color: enabled ? '#FFFFFF' : '#B2B2B2' }}
    >
      {label}
    </button>
  )
}

type AmountFieldProps = {
  id: string
  raw: string
  onRaw: (raw: string) => void
  /** What's in the pot the money comes from. */
  balance: number
  /** "Send All", "Select All"… fills in the whole balance. */
  fillLabel: string
  /** "Available Balance After Transfer"… */
  afterLabel: string
  /** Over the balance, under the field. */
  overMessage: string
  /** The pot is empty: say so instead of typing. */
  onEmpty: () => void
}

/**
 * Amount, with its quick-fill chip; under it, the green strip of what's left
 * (Figma 36907:25725 / 36975:18310), or a red note when it's too much.
 */
export function AmountField({ id, raw, onRaw, balance, fillLabel, afterLabel, overMessage, onEmpty }: AmountFieldProps) {
  const amount = Number(raw) || 0
  const tooHigh = amount > balance
  const empty = balance <= 0
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-manrope font-medium text-[12px] leading-[1.415] text-parkway-grey01">
        Amount
      </label>
      <div
        className="flex items-center justify-between gap-2.5 rounded-[4px] border px-4 py-[14px] transition-colors focus-within:border-parkway-tangerine01/60"
        style={{ borderColor: tooHigh ? '#FC5555' : '#DDDDDD' }}
        onPointerDown={(e) => {
          if (empty) {
            e.preventDefault()
            onEmpty()
          }
        }}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="font-manrope font-semibold text-[14px] leading-[1.415] text-parkway-grey01">₦</span>
          <input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            readOnly={empty}
            value={withCommas(raw)}
            onChange={(e) => onRaw(cleanAmount(e.target.value, 12))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
            placeholder="5,000.00"
            aria-invalid={tooHigh}
            className="min-w-0 flex-1 bg-transparent font-manrope font-medium text-[12px] leading-[1.415] tracking-[-0.24px] text-parkway-grey01 caret-parkway-tangerine01 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-[#A5A5A5] tabular-nums"
          />
        </span>
        <button
          type="button"
          onClick={() => (empty ? onEmpty() : onRaw(balance.toFixed(2)))}
          className="shrink-0 rounded-[4px] bg-[#FDF4F1] px-1.5 py-0.5 font-manrope font-medium text-[10px] leading-4 tracking-[-0.25px] text-parkway-tangerine01 active:scale-95 transition-transform"
        >
          {fillLabel}
        </button>
      </div>

      <Collapse open={amount > 0 && !tooHigh} duration={240}>
        <div className="flex items-start justify-between rounded-[6px] bg-[#F5FEF1] px-1.5 py-2">
          <span className="flex items-center gap-1.5">
            <img src={WarningGreen} alt="" className="size-3.5" />
            <span className="font-manrope font-medium text-[11px] leading-4 tracking-[-0.25px] text-[#44AC21]">{afterLabel}</span>
          </span>
          <span className="font-manrope font-bold text-[12px] leading-4 tracking-[-0.25px] text-[#44AC21] tabular-nums">{short(Math.max(0, balance - amount))}</span>
        </div>
      </Collapse>
      <Collapse open={tooHigh} duration={240}>
        <p className="font-manrope font-medium text-[11px] text-[#D94141]" aria-live="polite">
          {overMessage}
        </p>
      </Collapse>
    </div>
  )
}

/** The check before the PIN: Go Back, the amount, the details, the action. */
export function ConfirmView({
  amount,
  rows,
  action,
  onBack,
  onConfirm,
  note,
}: {
  amount: number
  rows: [string, ReactNode][]
  action: string
  onBack: () => void
  onConfirm: () => void
  /** Under the details, above the button (the auto-save schedule). */
  note?: ReactNode
}) {
  return (
    <div className="relative flex flex-col items-center gap-4">
      <span className="absolute left-0 top-0">
        <GoBack onClick={onBack} />
      </span>
      <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#F9F1D2] p-[5.455px]">
        <span className="relative size-full">
          <img src={IconWarning} alt="" className="absolute left-[9.37%] top-[9.37%] size-[81.26%]" />
        </span>
      </span>
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="font-display font-bold text-[30px] leading-normal tracking-[-1.5px] text-parkway-grey01 tabular-nums">₦{naira(amount)}</p>
        <p className="font-manrope font-normal text-[12px] leading-normal text-[#808080]">Kindly double-check the details below</p>
      </div>
      <div className="flex w-full flex-col gap-2.5 rounded-[8px] border border-[#F5F5F5] bg-[#FCF8E8] px-4 py-[18px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3">
            <span className="font-manrope font-medium text-[14px] text-[#727272] whitespace-nowrap">{k}</span>
            <span className="min-w-0 truncate text-right font-manrope font-bold text-[14px] text-parkway-grey01 tabular-nums">{v}</span>
          </div>
        ))}
      </div>
      {note}
      <button
        type="button"
        onClick={onConfirm}
        className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
      >
        {action}
      </button>
      <SavingsPartners />
    </div>
  )
}
