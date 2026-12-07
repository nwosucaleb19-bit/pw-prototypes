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

/** To the kobo. */
export const kobo = (n: number) => Math.round(n * 100) / 100
