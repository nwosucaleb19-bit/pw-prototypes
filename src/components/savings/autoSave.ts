import { type Frequency, addDays, startOfDay } from './goal'

/** A pot's auto save: how often, from when, until when (optional), how much. */
export type AutoSavePlanInput = {
  frequency: Frequency
  start: Date
  end: Date | null
  amount: number
}

export type AutoSave = AutoSavePlanInput & { status: 'running' | 'paused' }

/** What the auto-save PIN is confirming. */
export type AutoSaveAction = 'setup' | 'pause' | 'resume' | 'cancel'

/** One step of the schedule from `d`: a day, a week or a calendar month. */
function step(d: Date, frequency: Frequency, n: number) {
  if (frequency === 'Daily') return addDays(d, n)
  if (frequency === 'Weekly') return addDays(d, 7 * n)
  const m = new Date(d.getFullYear(), d.getMonth() + n, 1, d.getHours(), d.getMinutes())
  // The 31st in a 30-day month lands on its last day.
  const last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
  m.setDate(Math.min(d.getDate(), last))
  return m
}

/**
 * The deposit after the next one due: the first scheduled time after both
 * now and the start (so a plan starting 3 Dec shows 4 Dec, as in Figma
 * 37042:36837). Null once the schedule has run past its end date.
 */
export function nextDeposit(a: AutoSavePlanInput, now = new Date()) {
  const floor = Math.max(now.getTime(), a.start.getTime())
  let k = 1
  let d = step(a.start, a.frequency, k)
  while (d.getTime() <= floor && k < 5000) d = step(a.start, a.frequency, ++k)
  if (a.end && d > addDays(startOfDay(a.end), 1)) return null
  return d
}
