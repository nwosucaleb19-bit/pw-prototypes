import SavingsResult from './SavingsResult'

type Props = {
  ok: boolean
  amount: number
  from: string
  to: string
  onDone: () => void
}

/** Move Successful (Figma 36907:26367), or Move Failed (37042:35824). */
export default function SavingsMoveResult({ ok, amount, from, to, onDone }: Props) {
  return (
    <SavingsResult ok={ok} title={ok ? 'Move Successful' : 'Move Failed'} amount={amount} onDone={onDone}>
      <p className="font-manrope font-medium text-[13px] leading-[1.4] tracking-[-0.13px] text-parkway-grey09">
        The move from <b className="font-bold">{from}</b> to <b className="font-bold">{to}</b> {ok ? 'is successful.' : 'failed.'}
      </p>
    </SavingsResult>
  )
}
