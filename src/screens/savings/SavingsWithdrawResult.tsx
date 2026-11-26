import SavingsResult from './SavingsResult'

/** Withdrawal Successful (Figma 36975:18918), or Withdrawal Failed (37042:35892). */
export default function SavingsWithdrawResult({ ok, amount, onDone }: { ok: boolean; amount: number; onDone: () => void }) {
  return <SavingsResult ok={ok} title={ok ? 'Withdrawal Successful' : 'Withdrawal Failed'} amount={amount} onDone={onDone} />
}
