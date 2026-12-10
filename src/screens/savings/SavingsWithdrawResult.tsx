import SavingsResult from './SavingsResult'
import { clockTime, longDate } from '../../components/savings/goal'

type Props = {
  ok: boolean
  amount: number
  /** Set for a withdrawal with profit, scheduled for the 1st–5th. */
  scheduledFor?: Date
  onDone: () => void
}

/**
 * Withdrawal Successful (Figma 36975:18918), or Withdrawal Failed
 * (37042:35892). A withdrawal with profit is scheduled, not sent: the
 * same page says when it goes out.
 */
export default function SavingsWithdrawResult({ ok, amount, scheduledFor, onDone }: Props) {
  if (!scheduledFor)
    return <SavingsResult ok={ok} title={ok ? 'Withdrawal Successful' : 'Withdrawal Failed'} amount={amount} onDone={onDone} />
  return (
    <SavingsResult ok={ok} title={ok ? 'Withdrawal Scheduled' : 'Scheduling Failed'} amount={amount} onDone={onDone}>
      {ok && (
        <p className="font-manrope font-medium text-[13px] leading-[1.4] tracking-[-0.13px] text-parkway-grey09">
          Your savings and profit will be sent to your wallet on <b className="font-bold">{longDate(scheduledFor)}</b> at{' '}
          <b className="font-bold">{clockTime(scheduledFor, true)}</b>.
        </p>
      )}
    </SavingsResult>
  )
}
