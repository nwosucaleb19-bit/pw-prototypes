/**
 * Expected profit, as the FRD works it out: marginal tiers on the total
 * saved (15% a year up to ₦10,000, 10% from ₦10,001 to ₦100,000, 5% above),
 * accrued daily and shown after 10% withholding tax. ₦50,000 earns ₦13.56 a day.
 *
 * For the demo, money earns from the moment it lands; the real wallet
 * waits 24 hours before a deposit starts earning.
 */
const TIERS: [upTo: number, rate: number][] = [
  [10_000, 0.15],
  [100_000, 0.1],
  [Infinity, 0.05],
]

const WHT = 0.1

/** A day's profit after tax on this much saved. */
export function dailyNetProfit(totalSaved: number) {
  let gross = 0
  let from = 0
  for (const [upTo, rate] of TIERS) {
    if (totalSaved <= from) break
    gross += (Math.min(totalSaved, upTo) - from) * rate
    from = upTo
  }
  return (gross / 365) * (1 - WHT)
}

/** Whole days of this month gone by (at least one, so a new saver sees something). */
export function daysThisMonth(now = new Date()) {
  return Math.max(1, now.getDate() - 1)
}

/** Profit is added, and can be withdrawn, from the 1st to the 5th of each month. */
export const PROFIT_WINDOW_LAST_DAY = 5

/** ?window=open or ?window=closed shows either side of it, whatever today is. */
function windowOverride() {
  const v = new URLSearchParams(window.location.search).get('window')
  return v === 'open' ? true : v === 'closed' ? false : null
}

/** Inside the 1st–5th: savings can go out with their profit. */
export function inProfitWindow(now = new Date()) {
  return windowOverride() ?? now.getDate() <= PROFIT_WINDOW_LAST_DAY
}

/** The next 1st–5th to schedule a withdrawal with profit for: next month's. */
export function nextProfitWindow(now = new Date()) {
  return {
    start: new Date(now.getFullYear(), now.getMonth() + 1, 1),
    end: new Date(now.getFullYear(), now.getMonth() + 1, PROFIT_WINDOW_LAST_DAY),
  }
}

/** To the kobo. */
export const kobo = (n: number) => Math.round(n * 100) / 100
