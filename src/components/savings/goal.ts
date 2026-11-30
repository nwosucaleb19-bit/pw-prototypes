import Rent from '../../assets/figma/savings/goal-rent.svg'
import School from '../../assets/figma/savings/goal-school.svg'
import Emergency from '../../assets/figma/savings/goal-emergency.svg'
import Travel from '../../assets/figma/savings/goal-travel.svg'
import Business from '../../assets/figma/savings/goal-business.svg'
import Hajj from '../../assets/figma/savings/goal-hajj.svg'
import Wedding from '../../assets/figma/savings/goal-wedding.svg'
import Other from '../../assets/figma/savings/goal-other.svg'
// The 20px set from the Create a Pot sheet (Figma 37255:16260).
import RentSm from '../../assets/figma/savings/move/cat-rent.svg'
import SchoolSm from '../../assets/figma/savings/move/cat-school.svg'
import EmergencySm from '../../assets/figma/savings/move/cat-emergency.svg'
import TravelSm from '../../assets/figma/savings/move/cat-travel.svg'
import BusinessSm from '../../assets/figma/savings/move/cat-business.svg'
import HajjSm from '../../assets/figma/savings/move/cat-hajj.svg'
import WeddingSm from '../../assets/figma/savings/move/cat-wedding.svg'
import OtherSm from '../../assets/figma/savings/move/cat-other.svg'

/**
 * "What are you saving for?" (Figma 37042:38847), in the grid's order.
 * `icon` is the full screen's 24px icon, `iconSm` the sheet's 20px one.
 */
export const GOAL_CATEGORIES = [
  { id: 'rent', label: 'Rent', icon: Rent, iconSm: RentSm },
  { id: 'school', label: 'School fees', icon: School, iconSm: SchoolSm },
  { id: 'emergency', label: 'Emergency', icon: Emergency, iconSm: EmergencySm },
  { id: 'travel', label: 'Travel', icon: Travel, iconSm: TravelSm },
  { id: 'business', label: 'Business', icon: Business, iconSm: BusinessSm },
  { id: 'hajj', label: 'Hajj / Umrah', icon: Hajj, iconSm: HajjSm },
  { id: 'wedding', label: 'Wedding', icon: Wedding, iconSm: WeddingSm },
  { id: 'other', label: 'Other', icon: Other, iconSm: OtherSm },
] as const

export type GoalCategoryId = (typeof GOAL_CATEGORIES)[number]['id']

export const FREQUENCIES = ['Daily', 'Weekly', 'Monthly'] as const
export type Frequency = (typeof FREQUENCIES)[number]

/** A goal's auto save from Create a Goal: how often, when, and how much each time. */
export type AutoSavePlan = { frequency: Frequency; start: Date; end: Date; amount: number }

/** Everything the goal flow collects; what the PIN confirms. */
export type GoalPlan = {
  category: GoalCategoryId
  name: string
  target: number
  targetDate: Date
  autoSave: AutoSavePlan | null
}

/** "School fees" → "School Fees", as the confirm sheet shows a category. */
export function categoryTitle(id: GoalCategoryId) {
  const label = GOAL_CATEGORIES.find((c) => c.id === id)?.label ?? ''
  return label.replace(/\b\w/g, (c) => c.toUpperCase())
}

/** "Up to 15% expected profit a year … shown after 10% tax." */
const EXPECTED_RATE = 0.15 * 0.9

/**
 * What a goal's balance should earn by its target date, in whole naira:
 * the "+ ₦33 expected profit" badge on its dashboard.
 */
export function expectedProfit(balance: number, targetDate: Date, now = new Date()) {
  const days = Math.max(0, (startOfDay(targetDate).getTime() - startOfDay(now).getTime()) / 86_400_000)
  return Math.round(balance * EXPECTED_RATE * (days / 365))
}

// ── Dates ──────────────────────────────────────────────────────

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']
export const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const pad = (n: number) => String(n).padStart(2, '0')

/** Midnight on the same day. */
export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes())
}

export function addYears(d: Date, n: number) {
  return new Date(d.getFullYear() + n, d.getMonth(), d.getDate())
}

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** 2027-09-04 */
export function isoDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 9:30AM, or 9:30 AM with `spaced`. */
export function clockTime(d: Date, spaced = false) {
  const h = d.getHours() % 12 || 12
  return `${h}:${pad(d.getMinutes())}${spaced ? ' ' : ''}${d.getHours() < 12 ? 'AM' : 'PM'}`
}

/** 2026-09-04, 9:30AM */
export function isoDateTime(d: Date) {
  return `${isoDate(d)}, ${clockTime(d)}`
}

function ordinal(n: number) {
  const s = n % 100
  if (s >= 11 && s <= 13) return `${n}th`
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`
}

/** 31st Jan, 11:30:56 AM: a transaction's date and time on its receipt. */
export function receiptDateTime(d: Date) {
  const h = d.getHours() % 12 || 12
  return `${ordinal(d.getDate())} ${MONTHS_SHORT[d.getMonth()]}, ${h}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${d.getHours() < 12 ? 'AM' : 'PM'}`
}

/** 3rd Dec 2026 */
export function longDate(d: Date) {
  return `${ordinal(d.getDate())} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`
}
