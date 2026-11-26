import SavingsResult from './SavingsResult'

type Props = {
  created: boolean
  target: number
  name: string
  onDone: () => void
}

/** Goal Created (Figma 37063:41202), or No Goal Created (37209:25001). */
export default function SavingsGoalResult({ created, target, name, onDone }: Props) {
  return (
    <SavingsResult ok={created} title={created ? 'Goal Created' : 'No Goal Created'} amount={target} onDone={onDone}>
      <p className="font-manrope font-medium text-[14px] leading-normal tracking-[-0.28px] text-[#868686]">
        for <span className="font-bold">{name}</span>
      </p>
    </SavingsResult>
  )
}
