import { useEffect, useState } from 'react'
import BottomSheet from '../BottomSheet'
import { AutoSaveIcon } from './AutoSaveSheet'
import { short } from './SheetParts'
import { type AutoSave, nextDeposit } from './autoSave'
import { isoDate, isoDateTime } from './goal'
import StatusEllipse from '../../assets/figma/savings/autosave/status-ellipse.svg'
import StatusRefresh from '../../assets/figma/savings/autosave/status-refresh.svg'
import CalendarX from '../../assets/figma/savings/autosave/calendar-x.svg'
import Eraser from '../../assets/figma/savings/autosave/eraser.svg'
import Hand from '../../assets/figma/savings/autosave/hand.svg'
import Play from '../../assets/figma/savings/autosave/play.svg'
import IconWarning from '../../assets/figma/icon-warning-circle.svg'

type Ask = 'pause' | 'resume' | 'cancel'

type Props = {
  open: boolean
  onClose: () => void
  potName: string
  autoSave: AutoSave
  onEdit: () => void
  /** Pause, resume or cancel, confirmed: on to the PIN. */
  onAction: (action: Ask) => void
}

const ASK: Record<Ask, { title: string; body: string; yes: string }> = {
  // Figma 37042:37327
  pause: { title: 'Pause Auto Save', body: 'Are you sure you want to pause this auto save? You can easily resume at any time.', yes: 'Yes, Pause' },
  // Figma 37042:38416
  resume: { title: 'Resume Auto Save', body: 'Are you sure you want to resume this auto save?', yes: 'Yes, Resume' },
  // Not designed: worded like the two above.
  cancel: {
    title: 'Cancel Auto Save',
    body: 'Are you sure you want to cancel this auto save? You’ll need to set it up again to restart it.',
    yes: 'Yes, Cancel',
  },
}

const outline =
  'flex flex-1 items-center justify-center gap-2.5 rounded-[8px] border border-[#ECECEC] py-4 font-manrope font-medium text-[14px] leading-5 tracking-[-0.25px] text-parkway-grey01 active:bg-parkway-grey06 transition-colors'

/**
 * Auto Save Status (Figma 37042:36837 running, 37042:37883 paused): the
 * plan, then Cancel / Edit and Pause or Resume, each asking first.
 */
export default function AutoSaveStatusSheet({ open, onClose, potName, autoSave, onEdit, onAction }: Props) {
  const [ask, setAsk] = useState<Ask | null>(null)
  useEffect(() => {
    if (open) setAsk(null)
  }, [open])

  const running = autoSave.status === 'running'
  const next = nextDeposit(autoSave)
  const rows: [string, string][] = [
    ['Status', running ? 'Running' : 'Paused'],
    ['Amount', short(autoSave.amount)],
    ['Pot', potName],
    ['Frequency', autoSave.frequency],
    ['Start Date & Time', isoDateTime(autoSave.start)],
    ['Next Deposit Date', next ? isoDateTime(next) : '—'],
    ...(autoSave.end ? ([['End Date', isoDate(autoSave.end)]] as [string, string][]) : []),
  ]

  return (
    <BottomSheet open={open} onClose={ask ? () => setAsk(null) : onClose} showGrabber={false} padding={ask ? 'px-5 pt-5 pb-10' : 'px-5 pt-8 pb-10'}>
      <div key={ask ?? 'status'} className="min-h-0 overflow-y-auto hide-scrollbar animate-soft-in">
        {ask ? (
          <div className="flex flex-col items-center gap-4">
            <span className="flex size-10 items-center justify-center rounded-[21.818px] bg-[#F9F1D2] p-[5.455px]">
              <span className="relative size-full">
                <img src={IconWarning} alt="" className="absolute left-[9.37%] top-[9.37%] size-[81.26%]" />
              </span>
            </span>
            <div className="flex w-[307px] max-w-full flex-col gap-3 text-center">
              <h2 className="font-manrope font-semibold text-[20px] leading-normal text-black">{ASK[ask].title}</h2>
              <p className="font-manrope font-normal text-[14px] leading-normal text-[#605F5F]">{ASK[ask].body}</p>
            </div>
            <div className="flex w-full gap-4">
              <button type="button" onClick={() => setAsk(null)} className={outline}>
                No
              </button>
              <button
                type="button"
                onClick={() => onAction(ask)}
                className="flex flex-1 items-center justify-center rounded-[8px] bg-parkway-tangerine01 py-4 font-manrope font-medium text-[14px] leading-5 tracking-[-0.25px] text-white active:scale-[0.98] transition-transform"
              >
                {ASK[ask].yes}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5">
            <AutoSaveIcon size={40} ellipse={StatusEllipse} glyph={StatusRefresh} />
            <h2 className="w-[307px] max-w-full text-center font-manrope font-bold text-[20px] leading-[1.2] tracking-[-1px] text-parkway-grey01">
              Auto Save Status
            </h2>
            <div className="flex w-full flex-col gap-2.5 rounded-[8px] border border-[#F5F5F5] bg-[#FCF8E8] px-4 py-[18px]">
              {rows.map(([k, v]) => (
                <div key={k} className="flex h-[19px] items-center justify-between gap-3">
                  <span className="font-manrope font-medium text-[14px] leading-normal text-[#727272] whitespace-nowrap">{k}</span>
                  <span className="min-w-0 truncate text-right font-manrope font-bold text-[14px] leading-normal text-parkway-grey01 tabular-nums">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex w-full flex-col gap-3">
              <div className="flex gap-4">
                <button type="button" onClick={() => setAsk('cancel')} className={outline}>
                  <img src={CalendarX} alt="" className="size-[18px]" />
                  Cancel
                </button>
                <button type="button" onClick={onEdit} className={outline}>
                  <img src={Eraser} alt="" className="size-[18px]" />
                  Edit
                </button>
              </div>
              <button
                type="button"
                onClick={() => setAsk(running ? 'pause' : 'resume')}
                className="flex h-[51px] w-full items-center justify-center gap-2.5 rounded-[8px] bg-parkway-tangerine01 font-manrope font-medium text-[14px] leading-5 tracking-[-0.25px] text-white active:scale-[0.98] transition-transform"
              >
                <span className="flex size-7 items-center justify-center">
                  <img src={running ? Hand : Play} alt="" className="size-[18px]" />
                </span>
                {running ? 'Pause' : 'Resume'}
              </button>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
