import IconCheck from '../assets/figma/passcode/check.svg'

/** The small green check from the "created" sheet: 40px disc in two halo rings. */
export default function CreatedMark() {
  return (
    <div className="relative size-20 shrink-0">
      <span
        className="absolute inset-0 rounded-full bg-[rgba(41,204,106,0.05)]"
        style={{ animation: 'markHalo 800ms var(--ease-arrive) 260ms both' }}
      />
      <span
        className="absolute left-[10px] top-[10px] size-[60px] rounded-full bg-[rgba(41,204,106,0.1)]"
        style={{ animation: 'markHalo 800ms var(--ease-arrive) 200ms both' }}
      />
      <span
        className="absolute left-5 top-5 size-10 rounded-full bg-[#29CC6A] flex items-center justify-center"
        style={{ filter: 'drop-shadow(0 4.8px 7px #29CC6A)', animation: 'markPop 560ms var(--ease-pop) 140ms both' }}
      >
        <img
          src={IconCheck}
          alt=""
          className="size-5"
          style={{ animation: 'iconReveal 380ms var(--ease-travel) 380ms both' }}
        />
      </span>
    </div>
  )
}
