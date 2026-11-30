import type { ReactNode } from 'react'

/** The grey pill track holding two or more tabs (Recents / Beneficiaries, History / Statement). */
export function PillTabs({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`h-[48px] bg-[#f5f4f4] rounded-full p-1 flex ${className}`}>{children}</div>
}

/** One tab: white with a tangerine edge when it's the one showing. */
export function PillTab({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex-1 h-[40px] rounded-full flex items-center justify-center transition-all ${
        active ? 'bg-white border border-parkway-tangerine04' : 'bg-transparent'
      }`}
    >
      <span className="font-manrope font-semibold text-[14px] text-black">{children}</span>
    </button>
  )
}
