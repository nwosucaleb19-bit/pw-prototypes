import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import PhoneFrame, { StatusBar, HomeIndicator } from './components/PhoneFrame'
import { useIsMobile, useVisualViewport } from './hooks/useIsMobile'
import Home from './screens/Home'
import Transfer, { type Recipient } from './screens/Transfer'
import SendToBank from './screens/SendToBank'
import Send from './screens/Send'
import TransferSuccessRateMonitor from './screens/TransferSuccessRateMonitor'
import RecentsBeneficiaries from './screens/RecentsBeneficiaries'
import PinEntry from './screens/PinEntry'
import SendToParkway from './screens/SendToParkway'
import SendToInvoice from './screens/SendToInvoice'
import InvoicePinEntry from './screens/InvoicePinEntry'
import Success, {
  SUCCESS_VARIANTS,
  invoiceSuccessData,
  makeReceiptMeta,
  transferSuccessData,
  type SuccessData,
  type SuccessVariant,
} from './screens/Success'
import { INVOICES, type Invoice } from './data/invoices'
import type { Outcome } from './components/OutcomeMark'
import Welcome from './screens/onboarding/Welcome'
import PhoneNumber from './screens/onboarding/PhoneNumber'
import VerifyOtp from './screens/onboarding/VerifyOtp'
import IdentityChoice, { type IdMethod } from './screens/onboarding/IdentityChoice'
import IdentityVerification, { DEMO_IDENTITY, type IdentityRecord } from './screens/onboarding/IdentityVerification'
import AddressDetails, { type Address } from './screens/onboarding/AddressDetails'
import ResumeSignup from './screens/onboarding/ResumeSignup'
import { OnboardingProgressContext } from './onboarding/StepList'
import { SimulationContext, type Simulation } from './onboarding/network'
import FaceVerification from './screens/onboarding/FaceVerification'
import CreatePassword from './screens/onboarding/CreatePassword'
import SetPin from './screens/onboarding/SetPin'
import PasscodePrompt from './screens/passcode/PasscodePrompt'
import PasscodeEntry from './screens/passcode/PasscodeEntry'
import PasscodeLogin from './screens/login/PasscodeLogin'
import PasswordLogin from './screens/login/PasswordLogin'
import More from './screens/settings/More'
import Security from './screens/settings/Security'
import ConfirmPassword from './screens/settings/ConfirmPassword'
import { FlowHeader } from './components/settings/SettingsUI'
import SavingsIntro from './screens/savings/SavingsIntro'
import SavingsPin from './screens/savings/SavingsPin'
import SavingsDashboard from './screens/savings/SavingsDashboard'
import SavingsPot from './screens/savings/SavingsPot'
import SavingsTopUpSuccess from './screens/savings/SavingsTopUpSuccess'
import SavingsCreateGoal from './screens/savings/SavingsCreateGoal'
import SavingsGoalResult from './screens/savings/SavingsGoalResult'
import SavingsMoveResult from './screens/savings/SavingsMoveResult'
import SavingsWithdrawResult from './screens/savings/SavingsWithdrawResult'
import SavingsResult from './screens/savings/SavingsResult'
import BottomSheet from './components/BottomSheet'
import CreatedMark from './components/CreatedMark'
import SavingsHistory from './screens/savings/SavingsHistory'
import { GOALS_ENABLED } from './components/savings/features'
import { dailyNetProfit, daysThisMonth, kobo } from './components/savings/profit'
import type { AutoSave, AutoSaveAction, AutoSavePlanInput } from './components/savings/autoSave'
import type { SavingsActivity } from './components/savings/SavingsUI'
import { type GoalPlan, clockTime, expectedProfit, longDate } from './components/savings/goal'

type Screen =
  | 'home' | 'transfer'
  | 'sendToBank' | 'sendToParkway' | 'sendToInvoice'
  | 'send' | 'pin' | 'invoicePin'
  | 'successMonitor' | 'recentsBeneficiaries'
  | 'success'
  // Onboarding
  | 'welcome' | 'obPhone' | 'obOtp' | 'obIdChoice' | 'obIdVerify' | 'obAddress' | 'obFace' | 'obPassword' | 'obPin' | 'obPinConfirm' | 'obResume'
  // Passcode setup, offered on the dashboard right after onboarding
  | 'passcodePrompt' | 'passcodeNew' | 'passcodeConfirm'
  // Returning user: passcode login, and the password login after logging out
  | 'login' | 'loginPassword'
  // Settings: the More tab and its Security page
  | 'more' | 'security'
  // Security → Change Passcode, and its Forgot passcode? reset (code + password)
  | 'changeCurrent' | 'changeNew' | 'changeConfirm' | 'changeOtp' | 'resetPassword'
  // Mudarabah savings: intro + terms, the PIN that creates the wallet, its dashboard
  | 'savingsIntro' | 'savingsPin' | 'savingsHome'
  // The Save Anytime pot and its top up: PIN, then the success page
  | 'savingsPot' | 'savingsTopUpPin' | 'savingsTopUpDone'
  // Create a goal: goal + target (one screen, two steps), the PIN, then the result
  | 'savingsGoalNew' | 'savingsGoalPin' | 'savingsGoalDone'
  // Move money between pots: the PIN, then the result
  | 'savingsMovePin' | 'savingsMoveDone'
  // Withdraw to the spending wallet: the PIN, then the result
  | 'savingsWithdrawPin' | 'savingsWithdrawDone'
  // Delete a scheduled withdrawal: the PIN, then Success! over it
  | 'savingsWithdrawDeletePin'
  // Auto save: set up, pause, resume or cancel, each behind the PIN, then the result
  | 'savingsAutoSavePin' | 'savingsAutoSaveDone'
  // Every pot's transactions, filters and receipts, and statements
  | 'savingsHistory'

/** Chrome colours around the screen (status bar + home indicator) per screen. */
const CHROME: Partial<Record<Screen, { top: string; bottom: string; dark?: boolean }>> = {
  welcome: { top: '#F5F5F5', bottom: '#FFFFFF' },
  obResume: { top: '#FFFFFF', bottom: '#FAFAFA' },
  obFace: { top: '#525252', bottom: '#525252', dark: true },
  home: { top: '#FAFAFA', bottom: '#FFFFFF' },
  passcodePrompt: { top: '#FFFFFF', bottom: '#FFFFFF' },
  passcodeNew: { top: '#FBFBFB', bottom: '#FBFBFB' },
  passcodeConfirm: { top: '#FBFBFB', bottom: '#FBFBFB' },
  login: { top: '#FBFBFB', bottom: '#FBFBFB' },
  loginPassword: { top: '#FFFFFF', bottom: '#FBFBFB' },
  more: { top: '#FFFFFF', bottom: '#FFFFFF' },
  security: { top: '#FFFFFF', bottom: '#FBFBFB' },
  changeCurrent: { top: '#FBFBFB', bottom: '#FBFBFB' },
  changeNew: { top: '#FBFBFB', bottom: '#FBFBFB' },
  changeConfirm: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsIntro: { top: '#FFFFFF', bottom: '#FFFFFF' },
  savingsPin: { top: '#FFFFFF', bottom: '#FBFBFB' },
  savingsHome: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsPot: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsTopUpPin: { top: '#FFFFFF', bottom: '#FBFBFB' },
  savingsTopUpDone: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsGoalNew: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsGoalPin: { top: '#FFFFFF', bottom: '#FBFBFB' },
  savingsGoalDone: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsMovePin: { top: '#FFFFFF', bottom: '#FBFBFB' },
  savingsMoveDone: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsWithdrawPin: { top: '#FFFFFF', bottom: '#FBFBFB' },
  savingsWithdrawDeletePin: { top: '#FFFFFF', bottom: '#FBFBFB' },
  savingsWithdrawDone: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsAutoSavePin: { top: '#FFFFFF', bottom: '#FBFBFB' },
  savingsAutoSaveDone: { top: '#FBFBFB', bottom: '#FBFBFB' },
  savingsHistory: { top: '#FFFFFF', bottom: '#FBFBFB' },
}
const DEFAULT_CHROME = { top: '#FAFAFA', bottom: '#FAFAFA', dark: false }

const ONBOARDING_ORDER: { screen: Screen; label: string }[] = [
  { screen: 'welcome', label: 'Welcome' },
  { screen: 'obPhone', label: '1 · Phone number' },
  { screen: 'obOtp', label: '1 · Verify code' },
  { screen: 'obIdChoice', label: '2 · Choose BVN / NIN' },
  { screen: 'obIdVerify', label: '2 · BVN verification' },
  { screen: 'obAddress', label: '3 · Address + details sheet' },
  { screen: 'obFace', label: '4 · Face verification' },
  { screen: 'obPassword', label: '5 · Create password' },
  { screen: 'obPin', label: '6 · Set PIN' },
  { screen: 'obPinConfirm', label: '6 · Confirm PIN' },
]

const DEMO_PHONE = '08123456698'

/** The Parkway wallet that pays for savings top ups, as the top-up designs show it. */
const SAVINGS_WALLET = { balance: 300000, account: '9079208829' }

/** A savings pot: Save Anytime, or a goal with its plan. */
type SavingsPotState = {
  id: string
  name: string
  balance: number
  activity: SavingsActivity[]
  goal?: GoalPlan
  autoSave?: AutoSave
  /** A withdrawal with profit waiting for the 1st–5th, and its pending line in the activity. */
  scheduledWithdrawal?: { amount: number; at: Date; activityId: number }
}
const SAVE_ANYTIME: SavingsPotState = { id: 'anytime', name: 'Save Anytime', balance: 0, activity: [] }

/** Profit credited to a pot so far (the Profit Earned in its activity). */
const creditedProfit = (p: SavingsPotState) => p.activity.reduce((t, a) => t + (a.profit && a.status !== 'failed' ? a.amount : 0), 0)

/**
 * The profit the savings screens show, for the demo: each day's profit on
 * the total saved, shared across pots by balance; this month's builds up
 * until it's credited on the 1st.
 */
function savingsProfit(pots: SavingsPotState[], now = new Date()) {
  const saved = pots.reduce((sum, p) => sum + p.balance, 0)
  const daily = dailyNetProfit(saved)
  const month = daily * daysThisMonth(now)
  const share = (p: SavingsPotState) => (saved > 0 ? p.balance / saved : 0)
  return {
    total: kobo(pots.reduce((t, p) => t + creditedProfit(p), 0) + month),
    month: kobo(month),
    yesterday: kobo(daily),
    pot: (p: SavingsPotState) => ({
      total: kobo(creditedProfit(p) + month * share(p)),
      month: kobo(month * share(p)),
      yesterday: kobo(daily * share(p)),
    }),
  }
}

/**
 * The badge beside total profit. With goals on (Figma): this month on the
 * dashboard, yesterday on a pot. Save Anytime alone: this month matches the
 * total until the first credit on the 1st, so the dashboard shows yesterday
 * and the pot this month.
 */
const DASHBOARD_PROFIT: ProfitBadgeKind = GOALS_ENABLED ? 'month' : 'yesterday'
const POT_PROFIT: ProfitBadgeKind = GOALS_ENABLED ? 'yesterday' : 'month'
type ProfitBadgeKind = 'month' | 'yesterday'
const PROFIT_LABEL: Record<ProfitBadgeKind, string> = { month: 'this month', yesterday: 'yesterday' }

/** The email Statement fills in for the demo account. */
const SAVINGS_EMAIL = 'caleb@gmail.com'

/**
 * Review shortcut (?start=history): a saver a few months in, with the pots
 * from Figma 36879:22195 and profit credited on each 1st, so History has
 * every kind of transaction to show.
 */
function demoSavingsPots(now = new Date()): SavingsPotState[] {
  // A day of the month that hasn't come yet falls in the month before.
  const day = (monthsAgo: number, date: number, h: number, m: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, date, h, m, 41)
    return d > now ? new Date(d.getFullYear(), d.getMonth() - 1, date, h, m, 41) : d
  }
  // Profit is credited on the 1st: 10% tax off the gross.
  const profit = (id: number, monthsAgo: number, balanceBefore: number, gross: number): SavingsActivity => {
    const net = Math.round(gross * 0.9 * 100) / 100
    return { id, title: 'Profit Earned', amount: net, at: day(monthsAgo, 1, 0, 5), profit: { balanceBefore, gross } }
  }
  const rent: GoalPlan = {
    category: 'rent',
    name: 'Rent for 2027',
    target: 500000,
    targetDate: new Date(now.getFullYear() + 1, 2, 1),
    autoSave: null,
  }
  const pots: SavingsPotState[] = [
    {
      id: 'anytime',
      name: 'Save Anytime',
      balance: 20000,
      activity: [
        { id: 9, title: 'Top Up', amount: 5000, at: day(0, 12, 9, 42), status: 'failed' },
        // Withdrawals only come out of Save Anytime (or a goal that's met its target).
        { id: 10, title: 'Withdrawal', amount: -2500, at: day(0, 2, 10, 15), status: 'pending' },
        { id: 8, title: 'Move Funds', amount: -10000, at: day(0, 6, 18, 20) },
        profit(7, 0, 29672.4, 364),
        profit(5, 1, 29341.5, 367.66),
        { id: 4, title: 'Top Up', amount: 25000, at: day(2, 14, 21, 42) },
        { id: 3, title: 'Top Up', amount: 4341.5, at: day(2, 3, 11, 30) },
      ],
    },
    {
      id: 'goal-rent',
      name: 'Rent for 2027',
      balance: 100000,
      goal: rent,
      activity: [
        { id: 8, title: 'Move Funds', amount: 10000, at: day(0, 6, 18, 20) },
        profit(6, 0, 91640, 1124.4),
        { id: 2, title: 'Top Up', amount: 90000, at: day(1, 19, 8, 3) },
      ],
    },
  ]
  // Save Anytime only: no goal, and so nothing moved between pots.
  return GOALS_ENABLED
    ? pots
    : pots.filter((p) => !p.goal).map((p) => ({ ...p, balance: 30000, activity: p.activity.filter((a) => a.title !== 'Move Funds') }))
}

/** Screens the Flow menu files under Settings. */
const SETTINGS_SCREENS: Screen[] = ['more', 'security', 'changeCurrent', 'changeNew', 'changeConfirm', 'changeOtp', 'resetPassword']

/** The returning user on the passcode login screen. */
const LOGIN_USER = {
  firstName: 'Caleb',
  maskedPhone: '0801 *** **67',
  maskedEmail: 'ca****@gmail.com',
  passcode: '135790',
  password: 'Parkway@123',
}

/** Which onboarding step each screen belongs to. */
const STEP_OF: Partial<Record<Screen, number>> = {
  obPhone: 1, obOtp: 1, obIdChoice: 2, obIdVerify: 2, obAddress: 3, obFace: 4, obPassword: 5, obPin: 6, obPinConfirm: 6,
}
/** Where "Continue to …" lands for each step. */
const STEP_ENTRY: Record<number, Screen> = { 1: 'obPhone', 2: 'obIdChoice', 3: 'obAddress', 4: 'obFace', 5: 'obPassword', 6: 'obPin' }

/** Onboarding progress kept on the device so a returning user can resume. */
type Progress = { step: number; phone: string; idMethod: IdMethod; idRecord: IdentityRecord; address: Address | null }
const PROGRESS_KEY = 'pw.onboardingProgress'

function loadProgress(): Progress | null {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY)
    const p = raw ? (JSON.parse(raw) as Progress) : null
    return p && p.step >= 1 && p.step <= 6 ? p : null
  } catch {
    return null
  }
}
function saveProgress(p: Progress | null) {
  try {
    if (p) window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(p))
    else window.localStorage.removeItem(PROGRESS_KEY)
  } catch {
    /* storage unavailable: resume just won't be offered */
  }
}

const SAVED = loadProgress()

function initialStack(): Screen[] {
  try {
    const p = new URLSearchParams(window.location.search)
    if (p.get('start') === 'home' || p.get('preview')) return ['home']
    // Review shortcut: the passcode prompt over the dashboard.
    if (p.get('start') === 'passcode') return ['home', 'passcodePrompt']
    if (p.get('start') === 'login') return ['login']
    if (p.get('start') === 'settings') return ['more']
    if (p.get('start') === 'savings') return ['home', 'savingsIntro']
    // Review shortcut: straight into Create a Goal, the wallet already made.
    if (p.get('start') === 'goal') return GOALS_ENABLED ? ['home', 'savingsHome', 'savingsGoalNew'] : ['home', 'savingsHome']
    if (p.get('start') === 'history') return ['home', 'savingsHome', 'savingsHistory']
  } catch {
    /* ignore */
  }
  // Someone who left mid-signup comes back to the resume screen.
  return SAVED ? ['welcome', 'obResume'] : ['welcome']
}

/**
 * forward / back: a UIKit push and pop.
 * present: the success page rises over the flow.
 * dismiss: the success page leaves and reveals where the user lands.
 * tab: a bottom-nav switch; the new tab fades in over the old.
 */
type Direction = 'forward' | 'back' | 'present' | 'dismiss' | 'tab'

type PendingTxn = { amount: number; description: string }

const DEVICE_W = 415
const DEVICE_H = 874
const PAD = 32

const DEMO_RECIPIENT: Recipient = {
  name: 'Adetula Mabel',
  channel: 'Zenith Bank',
  maskedAccount: '0015***018',
  fullAccount: '0015478018',
  bankCode: 'zenith',
}

function useFitScale() {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const recompute = () => {
      // Figma captures need the screen at its true size.
      if (window.location.hash.includes('figmacapture')) return setScale(1)
      const s = Math.min(
        1,
        (window.innerHeight - PAD) / DEVICE_H,
        (window.innerWidth - PAD) / DEVICE_W,
      )
      setScale(s)
    }
    recompute()
    window.addEventListener('resize', recompute)
    return () => window.removeEventListener('resize', recompute)
  }, [])
  return scale
}

const VARIANT_KEY = 'pw.successVariant'

function initialVariant(): SuccessVariant {
  const ids = SUCCESS_VARIANTS.map((v) => v.id)
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('success') as SuccessVariant | null
    if (fromUrl && ids.includes(fromUrl)) return fromUrl
    const stored = window.localStorage.getItem(VARIANT_KEY) as SuccessVariant | null
    if (stored && ids.includes(stored)) return stored
  } catch {
    /* storage unavailable: fall through to the default */
  }
  return 'receipt'
}

export default function App() {
  const scale = useFitScale()
  const mobile = useIsMobile()
  const viewport = useVisualViewport(mobile)
  const [stack, setStack] = useState<Screen[]>(initialStack)
  const [recipient, setRecipient] = useState<Recipient | null>(null)
  const [pendingTxn, setPendingTxn] = useState<PendingTxn | null>(null)
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [successData, setSuccessData] = useState<SuccessData | null>(null)
  const [variant] = useState<SuccessVariant>(initialVariant)
  // Where the last transfer ended up; drives which result screen shows.
  const [outcome, setOutcome] = useState<Outcome>('success')
  // Outcome used by the side panel's preview buttons.
  const [previewOutcome] = useState<Outcome>(initialOutcome)
  const [recentsScope, setRecentsScope] = useState<'bank' | 'parkway'>('bank')
  const [direction, setDirection] = useState<Direction>('forward')
  const [phone, setPhone] = useState(SAVED?.phone ?? DEMO_PHONE)
  const [idMethod, setIdMethod] = useState<IdMethod>(SAVED?.idMethod ?? 'bvn')
  const [address, setAddress] = useState<Address | null>(SAVED?.address ?? null)
  const [savedStep, setSavedStep] = useState(SAVED?.step ?? 0)
  // Set while the "already have an account" sheet is up, so nothing is saved for resume.
  const [existingAccount, setExistingAccount] = useState(false)
  const [sim] = useState<Simulation>({ offline: false, faceFails: false })
  const [newPin, setNewPin] = useState('2580')
  // Set when onboarding finishes; the passcode prompt follows on the dashboard.
  const [passcodeDue, setPasscodeDue] = useState(false)
  const [newPasscode, setNewPasscode] = useState('')
  // The account's passcode: what login and Change Passcode check against.
  const [passcode, setPasscode] = useState(LOGIN_USER.passcode)
  // Change Passcode: the new one awaiting confirmation, and whether the user
  // got here by knowing the old one ('change') or via Forgot passcode? ('reset').
  const [draftPasscode, setDraftPasscode] = useState('')
  const [changeKind, setChangeKind] = useState<'change' | 'reset'>('change')
  // Security → Face or Touch ID (off, as drawn in Figma).
  const [faceIdOn, setFaceIdOn] = useState(false)
  // Set once the savings wallet is created; Savings then opens straight on its dashboard.
  const [savingsCreated, setSavingsCreated] = useState(() => initialStack().includes('savingsHome'))
  // Pots: Save Anytime, then the goals made. Each is ₦0.00 until its first
  // top up; top ups come from the wallet.
  const [pots, setPots] = useState<SavingsPotState[]>(() => (initialStack().includes('savingsHistory') ? demoSavingsPots() : [SAVE_ANYTIME]))
  const [openPotId, setOpenPotId] = useState('anytime')
  const [savingsWallet, setSavingsWallet] = useState(SAVINGS_WALLET.balance)
  const [pendingTopUp, setPendingTopUp] = useState({ potId: 'anytime', amount: 0 })
  // The goal waiting on its PIN, and whether that PIN made it.
  const [pendingGoal, setPendingGoal] = useState<GoalPlan | null>(null)
  const [goalCreated, setGoalCreated] = useState(true)
  // A goal made inside Move Money: its result returns there, sheet reopened.
  const [goalFromMove, setGoalFromMove] = useState(false)
  const [reopenMove, setReopenMove] = useState(false)
  const clearReopenMove = useCallback(() => setReopenMove(false), [])
  // The move waiting on its PIN, and whether that PIN went through.
  const [pendingMove, setPendingMove] = useState({ fromId: 'anytime', toId: 'anytime', amount: 0 })
  const [moveOk, setMoveOk] = useState(true)
  // The withdrawal waiting on its PIN, and whether that PIN went through.
  const [pendingWithdraw, setPendingWithdraw] = useState<{ potId: string; amount: number; scheduledFor?: Date }>({ potId: 'anytime', amount: 0 })
  const [withdrawOk, setWithdrawOk] = useState(true)
  // The scheduled withdrawal being deleted, and how its PIN went.
  const [pendingDelete, setPendingDelete] = useState<{ potId: string; at: Date }>({ potId: 'anytime', at: new Date() })
  const [deleteResult, setDeleteResult] = useState<'pin' | 'done' | 'failed'>('pin')
  const startDeleteSchedule = (potId: string) => {
    const at = pots.find((p) => p.id === potId)?.scheduledWithdrawal?.at
    if (!at) return
    setPendingDelete({ potId, at })
    setDeleteResult('pin')
    push('savingsWithdrawDeletePin')
  }
  // The auto-save change waiting on its PIN, and whether that PIN went through.
  const [pendingAuto, setPendingAuto] = useState<{ potId: string; action: AutoSaveAction; plan?: AutoSavePlanInput }>({ potId: 'anytime', action: 'setup' })
  const [autoOk, setAutoOk] = useState(true)
  const [idRecord, setIdRecord] = useState<IdentityRecord>(SAVED?.idRecord ?? DEMO_IDENTITY)
  const hasNavigated = useRef(false)
  const current = stack[stack.length - 1]

  useEffect(() => {
    try {
      window.localStorage.setItem(VARIANT_KEY, variant)
    } catch {
      /* ignore */
    }
  }, [variant])

  const navigate = useCallback((dir: Direction, next: (s: Screen[]) => Screen[]) => {
    hasNavigated.current = true
    setDirection(dir)
    setStack(next)
  }, [])

  const push = useCallback((screen: Screen) => navigate('forward', (s) => [...s, screen]), [navigate])
  const present = useCallback((screen: Screen) => navigate('present', (s) => [...s, screen]), [navigate])

  // After onboarding, the passcode prompt rises over the dashboard 1.5s in.
  // Leaving the dashboard first cancels the timer; it runs again on return.
  useEffect(() => {
    if (!passcodeDue || current !== 'home') return
    const t = window.setTimeout(() => {
      setPasscodeDue(false)
      present('passcodePrompt')
    }, 1500)
    return () => window.clearTimeout(t)
  }, [passcodeDue, current, present])
  const pop = useCallback(
    () => navigate('back', (s) => (s.length > 1 ? s.slice(0, -1) : s)),
    [navigate],
  )

  const finish = useCallback(() => {
    navigate('dismiss', () => ['home'])
    setRecipient(null)
    setPendingTxn(null)
    setInvoice(null)
  }, [navigate])

  const startTopUp = useCallback(
    (potId: string, amount: number) => {
      setPendingTopUp({ potId, amount })
      push('savingsTopUpPin')
    },
    [push],
  )

  const handleProceedToPin = useCallback(
    (txn: PendingTxn) => {
      setPendingTxn(txn)
      push('pin')
    },
    [push],
  )

  const handleConfirmInvoice = useCallback(
    (inv: Invoice) => {
      setInvoice(inv)
      push('invoicePin')
    },
    [push],
  )

  const handlePickRecipient = useCallback(
    (r: Recipient) => {
      setRecipient(r)
      push('send')
    },
    [push],
  )

  const handleTransferPinSuccess = (result: Outcome) => {
    if (!recipient || !pendingTxn) return
    setOutcome(result)
    setSuccessData(transferSuccessData(recipient, pendingTxn.amount, pendingTxn.description, makeReceiptMeta()))
    present('success')
  }

  const handleInvoicePinSuccess = (result: Outcome) => {
    if (!invoice) return
    setOutcome(result)
    setSuccessData(invoiceSuccessData(invoice, makeReceiptMeta()))
    present('success')
  }

  // A failed transfer goes back to the PIN step with the same details.
  const tryAgain = useCallback(() => {
    if (successData?.kind === 'invoice') {
      navigate('dismiss', () => ['home', 'transfer', 'sendToInvoice', 'invoicePin'])
    } else {
      navigate('dismiss', () => ['home', 'transfer', 'send', 'pin'])
    }
  }, [navigate, successData?.kind])

  const previewSuccess = (kind: 'transfer' | 'invoice', result: Outcome = previewOutcome) => {
    const meta = makeReceiptMeta()
    setOutcome(result)
    if (kind === 'transfer') {
      setRecipient(DEMO_RECIPIENT)
      setPendingTxn({ amount: 5000, description: 'For Food' })
      setSuccessData(transferSuccessData(DEMO_RECIPIENT, 5000, 'For Food', meta))
    } else {
      const inv = INVOICES[0]
      setInvoice(inv)
      setRecipient(null)
      setSuccessData(invoiceSuccessData(inv, meta))
    }
    navigate('present', () => ['home', 'success'])
  }

  // `?preview=transfer|invoice` opens straight on the success page (used for Figma captures).
  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('preview')
      if (p === 'transfer' || p === 'invoice') previewSuccess(p)
    } catch {
      /* ignore */
    }
    // Run once on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Prototype panel: jump to any onboarding screen with the stack it would have.
  const jumpTo = (target: Screen) => {
    const idx = ONBOARDING_ORDER.findIndex((o) => o.screen === target)
    const currentIdx = ONBOARDING_ORDER.findIndex((o) => o.screen === current)
    if (target === 'obPinConfirm') setNewPin('2580')
    navigate(currentIdx >= 0 && idx < currentIdx ? 'back' : 'forward', () => ONBOARDING_ORDER.slice(0, idx + 1).map((o) => o.screen))
  }

  // Record the furthest step reached whenever an onboarding screen is shown.
  useEffect(() => {
    if (current !== 'obOtp') setExistingAccount(false)
  }, [current])
  useEffect(() => {
    const step = STEP_OF[current]
    if (!step || existingAccount) return
    const next = Math.max(savedStep, step)
    if (next !== savedStep) setSavedStep(next)
    saveProgress({ step: next, phone, idMethod, idRecord, address })
  }, [current, savedStep, phone, idMethod, idRecord, address, existingAccount])

  const clearProgress = () => {
    saveProgress(null)
    setSavedStep(0)
    setAddress(null)
  }

  // Start Again keeps the verified phone and restarts from BVN / NIN.
  const startAgain = () => {
    setAddress(null)
    setIdMethod('bvn')
    setIdRecord(DEMO_IDENTITY)
    setSavedStep(2)
    saveProgress({ step: 2, phone, idMethod: 'bvn', idRecord: DEMO_IDENTITY, address: null })
    navigate('forward', () => ['welcome', 'obIdChoice'])
  }

  const renderScreen = (screen: Screen): ReactNode => {
    switch (screen) {
      case 'welcome':
        return <Welcome onCreateAccount={() => { clearProgress(); push('obPhone') }} />
      case 'obResume':
        return (
          <ResumeSignup
            currentStep={Math.max(1, savedStep)}
            identity={{ label: idMethod.toUpperCase(), record: idRecord }}
            onBack={pop}
            onContinue={() => jumpTo(STEP_ENTRY[Math.max(1, savedStep)])}
            onEditAddress={() => jumpTo('obAddress')}
            onStartAgain={startAgain}
          />
        )
      case 'obPhone':
        return (
          <PhoneNumber
            onBack={pop}
            onCodeSent={(n) => { setPhone(n); push('obOtp') }}
          />
        )
      case 'obOtp':
        return (
          <VerifyOtp
            phone={phone}
            onBack={pop}
            onVerified={() => push('obIdChoice')}
            onExistingAccount={() => { setExistingAccount(true); clearProgress() }}
          />
        )
      case 'obIdChoice':
        return <IdentityChoice onBack={pop} onPick={(m) => { setIdMethod(m); push('obIdVerify') }} />
      case 'obIdVerify':
        return (
          <IdentityVerification
            key={idMethod}
            method={idMethod}
            onBack={pop}
            onVerified={(r) => { setIdRecord(r); push('obAddress') }}
          />
        )
      case 'obAddress':
        return (
          <AddressDetails
            label={idMethod.toUpperCase()}
            record={idRecord}
            onBack={pop}
            initial={address}
            onContinue={(a) => { setAddress(a); push('obFace') }}
          />
        )
      case 'obFace':
        return <FaceVerification onBack={pop} onComplete={() => push('obPassword')} />
      case 'obPassword':
        return <CreatePassword onCreated={() => push('obPin')} />
      case 'obPin':
        return <SetPin key="set" mode="set" onDone={(p) => { setNewPin(p); push('obPinConfirm') }} />
      case 'obPinConfirm':
        // Account is ready: the wallet rises in like a result page.
        return <SetPin key="confirm" mode="confirm" expected={newPin} onBack={pop} onDone={() => { clearProgress(); setPasscodeDue(true); navigate('present', () => ['home']) }} />
      case 'passcodePrompt':
        return <PasscodePrompt onSetPasscode={() => push('passcodeNew')} />
      case 'passcodeNew':
        return <PasscodeEntry mode="new" onComplete={(code) => { setNewPasscode(code); push('passcodeConfirm') }} />
      case 'login':
        return (
          <PasscodeLogin
            firstName={LOGIN_USER.firstName}
            maskedPhone={LOGIN_USER.maskedPhone}
            passcode={passcode}
            onSuccess={() => navigate('present', () => ['home'])}
            onLogout={() => navigate('forward', () => ['loginPassword'])}
            onPasswordLogin={() => navigate('forward', () => ['loginPassword'])}
            onLockedGoBack={() => navigate('forward', () => ['loginPassword'])}
          />
        )
      case 'loginPassword':
        return (
          <PasswordLogin
            onLogin={() => navigate('present', () => ['home'])}
            onCreateAccount={() => { clearProgress(); navigate('forward', () => ['welcome', 'obPhone']) }}
          />
        )
      case 'passcodeConfirm':
        return <PasscodeEntry mode="confirm" expected={newPasscode} onBack={pop} onDone={() => { setPasscode(newPasscode); navigate('dismiss', () => ['home']) }} />
      case 'home':
        return (
          <Home
            onOpenTransfer={() => push('transfer')}
            onOpenSavings={() => push(savingsCreated ? 'savingsHome' : 'savingsIntro')}
            onOpenMore={() => navigate('tab', () => ['more'])}
          />
        )
      case 'savingsIntro':
        return <SavingsIntro onBack={pop} onAccept={() => push('savingsPin')} />
      case 'savingsPin':
        return (
          <SavingsPin
            onBack={pop}
            onDone={() => {
              setSavingsCreated(true)
              // The intro and PIN are done with: back from the dashboard is Home.
              navigate('forward', () => ['home', 'savingsHome'])
            }}
          />
        )
      case 'savingsHome':
        return (
          <SavingsDashboard
            totalSaved={pots.reduce((sum, p) => sum + p.balance, 0)}
            // Credited so far plus this month's, after tax.
            totalProfit={savingsProfit(pots).total}
            profitBadge={{ amount: savingsProfit(pots)[DASHBOARD_PROFIT], label: PROFIT_LABEL[DASHBOARD_PROFIT] }}
            pots={pots}
            onBack={pop}
            onOpenPot={(id) => {
              setOpenPotId(id)
              push('savingsPot')
            }}
            onWithdraw={(potId, amount, scheduledFor) => {
              setPendingWithdraw({ potId, amount, scheduledFor })
              push('savingsWithdrawPin')
            }}
            onCreateGoal={() => {
              setPendingGoal(null)
              push('savingsGoalNew')
            }}
            onOpenHistory={() => push('savingsHistory')}
            walletBalance={savingsWallet}
            walletAccount={SAVINGS_WALLET.account}
            anytime={{
              autoSave: pots.find((p) => p.id === 'anytime')?.autoSave ?? null,
              scheduledWithdrawal: pots.find((p) => p.id === 'anytime')?.scheduledWithdrawal ?? null,
              onDeleteSchedule: () => startDeleteSchedule('anytime'),
              onTopUp: (amount) => startTopUp('anytime', amount),
              onAutoSaveSetup: (plan) => {
                setPendingAuto({ potId: 'anytime', action: 'setup', plan })
                push('savingsAutoSavePin')
              },
              onAutoSaveEdit: (plan) =>
                setPots((list) => list.map((p) => (p.id === 'anytime' && p.autoSave ? { ...p, autoSave: { ...plan, status: p.autoSave.status } } : p))),
              onAutoSaveAction: (action) => {
                setPendingAuto({ potId: 'anytime', action })
                push('savingsAutoSavePin')
              },
            }}
          />
        )
      case 'savingsHistory':
        return <SavingsHistory pots={pots} email={SAVINGS_EMAIL} onBack={pop} />
      case 'savingsPot': {
        const pot = pots.find((p) => p.id === openPotId) ?? pots[0]
        return (
          <SavingsPot
            id={pot.id}
            name={pot.name}
            balance={pot.balance}
            totalProfit={savingsProfit(pots).pot(pot).total}
            profitBadge={{ amount: savingsProfit(pots).pot(pot)[POT_PROFIT], label: PROFIT_LABEL[POT_PROFIT] }}
            onOpenHistory={() => push('savingsHistory')}
            activity={pot.activity}
            goal={
              pot.goal && {
                target: pot.goal.target,
                expectedProfit: expectedProfit(pot.balance, pot.goal.targetDate),
                targetDate: pot.goal.targetDate,
              }
            }
            walletBalance={savingsWallet}
            walletAccount={SAVINGS_WALLET.account}
            onBack={pop}
            onTopUp={(amount) => startTopUp(pot.id, amount)}
            pots={pots.map(({ id, name, balance }) => ({ id, name, balance }))}
            onMove={(move) => {
              setPendingMove(move)
              push('savingsMovePin')
            }}
            onCreatePot={(plan) => {
              setPendingGoal(plan)
              setGoalFromMove(true)
              push('savingsGoalPin')
            }}
            // Every pot has its own auto save: Save Anytime and each goal.
            autoSave={pot.autoSave ?? null}
            onAutoSaveSetup={(plan) => {
              setPendingAuto({ potId: pot.id, action: 'setup', plan })
              push('savingsAutoSavePin')
            }}
            onAutoSaveEdit={(plan) =>
              setPots((list) => list.map((p) => (p.id === pot.id && p.autoSave ? { ...p, autoSave: { ...plan, status: p.autoSave.status } } : p)))
            }
            onAutoSaveAction={(action) => {
              setPendingAuto({ potId: pot.id, action })
              push('savingsAutoSavePin')
            }}
            scheduledWithdrawal={pot.scheduledWithdrawal ?? null}
            onDeleteSchedule={() => startDeleteSchedule(pot.id)}
            onWithdraw={(amount, scheduledFor) => {
              setPendingWithdraw({ potId: pot.id, amount, scheduledFor })
              push('savingsWithdrawPin')
            }}
            openMove={reopenMove}
            onMoveOpened={clearReopenMove}
          />
        )
      }
      case 'savingsMovePin':
        return (
          <PinEntry
            title=""
            onBack={pop}
            onSuccess={(result) => {
              const ok = result !== 'failed'
              setMoveOk(ok)
              if (ok) {
                const { fromId, toId, amount } = pendingMove
                const at = new Date()
                setPots((list) =>
                  list.map((p) =>
                    p.id === fromId
                      ? { ...p, balance: p.balance - amount, activity: [{ id: at.getTime(), title: 'Move Funds', amount: -amount, at }, ...p.activity] }
                      : p.id === toId
                        ? { ...p, balance: p.balance + amount, activity: [{ id: at.getTime() + 1, title: 'Move Funds', amount, at }, ...p.activity] }
                        : p,
                  ),
                )
              }
              // The PIN is spent: the result takes its place.
              navigate('forward', (st) => [...st.slice(0, -1), 'savingsMoveDone'])
            }}
          />
        )
      case 'savingsWithdrawPin':
        return (
          <PinEntry
            title=""
            onBack={pop}
            onSuccess={(result) => {
              const ok = result !== 'failed'
              setWithdrawOk(ok)
              if (ok) {
                const { potId, amount, scheduledFor } = pendingWithdraw
                const at = new Date()
                if (scheduledFor) {
                  // With profit, on the day picked: pending till then, the money stays saved.
                  setPots((list) =>
                    list.map((p) =>
                      p.id === potId
                        ? {
                            ...p,
                            scheduledWithdrawal: { amount, at: scheduledFor, activityId: at.getTime() },
                            activity: [{ id: at.getTime(), title: 'Withdrawal', amount: -amount, at, status: 'pending' }, ...p.activity],
                          }
                        : p,
                    ),
                  )
                } else {
                  setPots((list) =>
                    list.map((p) =>
                      p.id === potId
                        ? { ...p, balance: p.balance - amount, activity: [{ id: at.getTime(), title: 'Withdrawal', amount: -amount, at }, ...p.activity] }
                        : p,
                    ),
                  )
                  // Into the spending wallet.
                  setSavingsWallet((w) => w + amount)
                }
              }
              navigate('forward', (st) => [...st.slice(0, -1), 'savingsWithdrawDone'])
            }}
          />
        )
      case 'savingsAutoSavePin':
        return (
          <PinEntry
            title=""
            onBack={pop}
            onSuccess={(result) => {
              const ok = result !== 'failed'
              setAutoOk(ok)
              if (ok) {
                const { potId, action, plan } = pendingAuto
                setPots((list) =>
                  list.map((p) => {
                    if (p.id !== potId) return p
                    if (action === 'setup' && plan) return { ...p, autoSave: { ...plan, status: 'running' } }
                    if (action === 'cancel') return { ...p, autoSave: undefined }
                    return p.autoSave ? { ...p, autoSave: { ...p.autoSave, status: action === 'pause' ? 'paused' : 'running' } } : p
                  }),
                )
              }
              navigate('forward', (st) => [...st.slice(0, -1), 'savingsAutoSaveDone'])
            }}
          />
        )
      case 'savingsAutoSaveDone': {
        const { action, plan } = pendingAuto
        if (action === 'setup')
          // Figma 37042:36483 / 37042:36634
          return <SavingsResult ok={autoOk} title={autoOk ? 'Auto Save Successful' : 'Auto Save Failed'} amount={plan?.amount ?? 0} onDone={pop} />
        // Figma 37042:37720 (paused), 37042:38619 (resumed); cancelled and the failures follow suit.
        const title = autoOk
          ? { pause: 'Auto Save Paused', resume: 'Auto Save Resumed!', cancel: 'Auto Save Cancelled' }[action]
          : { pause: 'Auto Save Not Paused', resume: 'Auto Save Not Resumed', cancel: 'Auto Save Not Cancelled' }[action]
        return <SavingsResult ok={autoOk} title={title} onDone={pop} />
      }
      case 'savingsWithdrawDeletePin':
        // Figma 37042:36077, then Success! over the PIN (37042:36175).
        if (deleteResult === 'failed') return <SavingsResult ok={false} title="Schedule Not Deleted" onDone={pop} />
        return (
          <div className="relative h-full w-full">
            <PinEntry
              title=""
              onBack={pop}
              onSuccess={(result) => {
                if (result === 'failed') return setDeleteResult('failed')
                setPots((list) =>
                  list.map((p) =>
                    p.id === pendingDelete.potId && p.scheduledWithdrawal
                      ? {
                          ...p,
                          scheduledWithdrawal: undefined,
                          activity: p.activity.filter((a) => a.id !== p.scheduledWithdrawal?.activityId),
                        }
                      : p,
                  ),
                )
                setDeleteResult('done')
              }}
            />
            <BottomSheet open={deleteResult === 'done'} onClose={pop} showGrabber={false} padding="px-5 pt-5 pb-10">
              <div className="flex flex-col items-center gap-4">
                <div className="flex w-full flex-col items-center gap-1.5">
                  <CreatedMark />
                  <div className="flex w-full flex-col items-center gap-2 text-center">
                    <p className="font-manrope font-bold text-[18px] leading-normal tracking-[-0.54px] text-[#1F2937]">Success!</p>
                    <p className="font-manrope font-medium text-[13px] leading-[1.4] tracking-[-0.13px] text-parkway-grey09">
                      This withdrawal scheduled to occur on <b className="font-bold">{longDate(pendingDelete.at)}</b> at{' '}
                      <b className="font-bold">{clockTime(pendingDelete.at, true)}</b> has been deleted.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={pop}
                  className="h-12 w-full rounded-[8px] bg-parkway-tangerine01 font-manrope font-semibold text-[14px] leading-[1.8] text-white active:scale-[0.98] transition-transform"
                >
                  Done
                </button>
              </div>
            </BottomSheet>
          </div>
        )
      case 'savingsWithdrawDone':
        return <SavingsWithdrawResult ok={withdrawOk} amount={pendingWithdraw.amount} scheduledFor={pendingWithdraw.scheduledFor} onDone={pop} />
      case 'savingsMoveDone': {
        const name = (id: string) => pots.find((p) => p.id === id)?.name ?? ''
        return (
          <SavingsMoveResult
            ok={moveOk}
            amount={pendingMove.amount}
            from={name(pendingMove.fromId)}
            to={name(pendingMove.toId)}
            onDone={pop}
          />
        )
      }
      case 'savingsTopUpPin':
        return (
          <PinEntry
            title=""
            onBack={pop}
            onSuccess={() => {
              const { potId, amount } = pendingTopUp
              setPots((list) =>
                list.map((p) =>
                  p.id === potId
                    ? { ...p, balance: p.balance + amount, activity: [{ id: Date.now(), title: 'Top Up', amount, at: new Date() }, ...p.activity] }
                    : p,
                ),
              )
              setSavingsWallet((w) => w - amount)
              // The PIN is spent: the success page takes its place.
              navigate('forward', (st) => [...st.slice(0, -1), 'savingsTopUpDone'])
            }}
          />
        )
      case 'savingsTopUpDone':
        // Done returns to whichever dashboard the top up started from.
        return <SavingsTopUpSuccess amount={pendingTopUp.amount} onDone={pop} />
      case 'savingsGoalNew':
        return (
          <SavingsCreateGoal
            // Back from the PIN, the details are still filled in.
            initial={pendingGoal}
            onBack={pop}
            onConfirm={(plan) => {
              setPendingGoal(plan)
              setGoalFromMove(false)
              push('savingsGoalPin')
            }}
          />
        )
      case 'savingsGoalPin':
        return (
          <PinEntry
            title=""
            onBack={pop}
            onSuccess={(result) => {
              const ok = result !== 'failed'
              setGoalCreated(ok)
              if (ok && pendingGoal) {
                const goal = pendingGoal
                // An auto save set while creating the goal starts running with it.
                const autoSave = goal.autoSave ? { ...goal.autoSave, status: 'running' as const } : undefined
                setPots((list) => [...list, { id: `goal-${Date.now()}`, name: goal.name, balance: 0, activity: [], goal, autoSave }])
              }
              // The goal screens and PIN are spent: the result takes their place.
              // Made inside Move Money, the result sits over the pot it came from.
              if (goalFromMove) navigate('forward', (st) => [...st.slice(0, -1), 'savingsGoalDone'])
              else navigate('forward', () => ['home', 'savingsHome', 'savingsGoalDone'])
            }}
          />
        )
      case 'savingsGoalDone':
        return pendingGoal ? (
          <SavingsGoalResult
            created={goalCreated}
            target={pendingGoal.target}
            name={pendingGoal.name}
            onDone={() => {
              // Back to Move Money, where To can now pick the new pot.
              if (goalFromMove) setReopenMove(true)
              pop()
            }}
          />
        ) : null
      case 'more':
        return (
          <More
            onSelectTab={(t) => { if (t === 'home') navigate('tab', () => ['home']) }}
            onOpenSecurity={() => push('security')}
            onLogout={() => navigate('dismiss', () => ['login'])}
          />
        )
      case 'security':
        return (
          <Security
            onBack={pop}
            faceIdOn={faceIdOn}
            onToggleFaceId={() => setFaceIdOn((v) => !v)}
            onChangePasscode={() => { setChangeKind('change'); push('changeCurrent') }}
          />
        )
      case 'changeCurrent':
        return (
          <PasscodeEntry
            mode="current"
            expected={passcode}
            onBack={pop}
            onVerified={() => push('changeOtp')}
            onForgot={() => { setChangeKind('reset'); push('changeOtp') }}
          />
        )
      // A one-time code to the phone and email, on both paths: after the
      // current passcode (change), or as the first check of a reset.
      case 'changeOtp':
        return (
          <VerifyOtp
            phone={LOGIN_USER.maskedPhone}
            onBack={pop}
            onVerified={() => push(changeKind === 'reset' ? 'resetPassword' : 'changeNew')}
            header={
              changeKind === 'reset'
                ? <FlowHeader title="Reset Passcode" onBack={pop} step={1} steps={2} />
                : <FlowHeader title="Change Passcode" onBack={pop} />
            }
            title="Verify it’s you"
            sub={<>Enter the 4-digit code we sent to<br />{LOGIN_USER.maskedPhone} and {LOGIN_USER.maskedEmail}.</>}
            verifiedText="Code verified"
            sentTo={`${LOGIN_USER.maskedPhone} and ${LOGIN_USER.maskedEmail}`}
          />
        )
      case 'resetPassword':
        return (
          <ConfirmPassword
            expected={LOGIN_USER.password}
            onBack={pop}
            onVerified={() => push('changeNew')}
            onLockedOut={() => navigate('dismiss', () => ['loginPassword'])}
          />
        )
      case 'changeNew':
        return (
          <PasscodeEntry
            mode="new"
            avoid={passcode}
            subtitle="Choose 6 digits you haven’t used before"
            onBack={pop}
            onComplete={(code) => { setDraftPasscode(code); push('changeConfirm') }}
          />
        )
      case 'changeConfirm':
        return (
          <PasscodeEntry
            mode="confirm"
            expected={draftPasscode}
            subtitle="Enter your new passcode again"
            onBack={pop}
            doneTitle={changeKind === 'reset' ? 'Your Passcode has been reset!' : 'Your Passcode has been changed!'}
            doneBody={`Use it the next time you open the app. We’ve sent a security alert to ${LOGIN_USER.maskedPhone} and your email.`}
            doneLabel="Back to Security"
            onDone={() => { setPasscode(draftPasscode); navigate('back', () => ['more', 'security']) }}
          />
        )
      case 'transfer':
        return (
          <Transfer
            onBack={pop}
            onPickRecipient={handlePickRecipient}
            onOpenToBank={() => push('sendToBank')}
            onOpenToParkway={() => push('sendToParkway')}
            onOpenToInvoice={() => push('sendToInvoice')}
          />
        )
      case 'sendToBank':
        return (
          <SendToBank
            onBack={pop}
            onConfirmRecipient={handlePickRecipient}
            onOpenSuccessMonitor={() => push('successMonitor')}
            onOpenSeeAll={() => { setRecentsScope('bank'); push('recentsBeneficiaries') }}
          />
        )
      case 'sendToParkway':
        return (
          <SendToParkway
            onBack={pop}
            onConfirmRecipient={handlePickRecipient}
            onOpenSeeAll={() => { setRecentsScope('parkway'); push('recentsBeneficiaries') }}
          />
        )
      case 'sendToInvoice':
        return <SendToInvoice onBack={pop} onConfirm={handleConfirmInvoice} />
      case 'invoicePin':
        return invoice ? <InvoicePinEntry onBack={pop} onSuccess={handleInvoicePinSuccess} /> : null
      case 'successMonitor':
        return <TransferSuccessRateMonitor onBack={pop} />
      case 'recentsBeneficiaries':
        return (
          <RecentsBeneficiaries onBack={pop} onPickRecipient={handlePickRecipient} scope={recentsScope} />
        )
      case 'send':
        return recipient ? (
          <Send recipient={recipient} onBack={pop} onProceedToPin={handleProceedToPin} />
        ) : null
      case 'pin':
        return recipient && pendingTxn ? (
          <PinEntry
            title="Send Money"
            onBack={pop}
            onSuccess={handleTransferPinSuccess}
          />
        ) : null
      case 'success':
        return successData ? (
          <Success
            // A new receipt or a variant switch replays the entrance.
            key={`${successData.reference}-${variant}-${outcome}`}
            data={successData}
            variant={variant}
            outcome={outcome}
            onDone={finish}
            onTryAgain={tryAgain}
          />
        ) : null
    }
  }

  const flow: Flow = current === 'login' || current === 'loginPassword'
    ? 'login'
    : SETTINGS_SCREENS.includes(current)
    ? 'settings'
    : current.startsWith('savings')
    ? 'savings'
    : current.startsWith('passcode')
    ? 'passcode'
    : current === 'welcome' || current === 'obResume' || ONBOARDING_ORDER.some((o) => o.screen === current)
      ? 'onboarding'
      : 'transfer'

  const screenKey = `${current}-${stack.length}`
  const currentEl = renderScreen(current)

  // ── Keep the previous screen on stage while the next one arrives ──
  // The leaving screen keeps its key, so React keeps the same instance
  // (its state, e.g. a green PIN, stays visible while it recedes).
  const prevRef = useRef<{ key: string; el: ReactNode } | null>(null)
  const [leaving, setLeaving] = useState<{ key: string; el: ReactNode; dir: Direction } | null>(null)
  const prev = prevRef.current
  if (prev && prev.key !== screenKey && leaving?.key !== prev.key) {
    setLeaving({ key: prev.key, el: prev.el, dir: direction })
  }
  useLayoutEffect(() => {
    prevRef.current = { key: screenKey, el: currentEl }
  })

  // Safety net in case an animationend never fires (e.g. a hidden tab).
  useEffect(() => {
    if (!leaving) return
    const t = window.setTimeout(() => setLeaving(null), 900)
    return () => window.clearTimeout(t)
  }, [leaving])

  const enterClass = hasNavigated.current ? `enter-${direction}` : ''
  const chrome = { ...DEFAULT_CHROME, ...CHROME[current] }
  const chromeTransition = 'background-color 420ms var(--ease-nav)'

  const layers: { key: string; el: ReactNode; className: string; isLeaving: boolean }[] = []
  if (leaving && leaving.key !== screenKey) {
    layers.push({ key: leaving.key, el: leaving.el, className: `leave-${leaving.dir} screen-leaving`, isLeaving: true })
  }
  layers.push({ key: screenKey, el: currentEl, className: enterClass, isLeaving: false })

  const pickFlow = (f: Flow) => {
    if (f === flow) return
    if (f === 'onboarding') navigate('dismiss', () => ['welcome'])
    else if (f === 'passcode') navigate('present', () => ['home', 'passcodePrompt'])
    else if (f === 'login') navigate('dismiss', () => ['login'])
    else if (f === 'settings') navigate('tab', () => ['more'])
    else if (f === 'savings') {
      setSavingsCreated(false)
      setPots([SAVE_ANYTIME])
      setPendingGoal(null)
      setGoalFromMove(false)
      setReopenMove(false)
      setSavingsWallet(SAVINGS_WALLET.balance)
      navigate('forward', () => ['home', 'savingsIntro'])
    }
    else finish()
  }

  // On a phone the browser's own bar takes the top colour of the screen.
  useEffect(() => {
    if (!mobile) return
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', chrome.top)
  }, [mobile, chrome.top])

  const screens = (
    <SimulationContext.Provider value={sim}>
      <OnboardingProgressContext.Provider
        value={{ identity: { label: idMethod.toUpperCase(), record: idRecord }, onEditAddress: () => jumpTo('obAddress') }}
      >
        <div className="relative flex-1 overflow-hidden bg-parkway-bg">
          {layers.map((l) => (
            <div
              key={l.key}
              className={`screen-layer ${l.className}`}
              aria-hidden={l.isLeaving || undefined}
              inert={l.isLeaving}
              onAnimationEnd={
                l.isLeaving
                  ? (e) => {
                      if (e.target === e.currentTarget) setLeaving(null)
                    }
                  : undefined
              }
            >
              {l.el}
            </div>
          ))}
        </div>
      </OnboardingProgressContext.Provider>
    </SimulationContext.Provider>
  )

  // Phone: the app is the whole screen. The real status bar and home
  // indicator replace the drawn ones; their safe areas take the chrome colours.
  // It follows the visible area, so the phone keyboard pushes it up rather
  // than covering it.
  if (mobile) {
    return (
      <div
        className="fixed inset-x-0 top-0 no-tap-highlight"
        style={
          viewport
            ? { height: viewport.height, transform: `translate3d(0,${viewport.top}px,0)` }
            : { height: '100dvh' }
        }
      >
        <div id="phone-screen" className="h-full w-full flex flex-col">
          <div className="shrink-0" style={{ height: 'env(safe-area-inset-top)', background: chrome.top, transition: chromeTransition }} />
          {screens}
          {/* With the keyboard up, the home indicator is hidden behind it. */}
          <div
            className="shrink-0"
            style={{
              height: viewport?.keyboardOpen ? 0 : 'env(safe-area-inset-bottom)',
              background: chrome.bottom,
              transition: chromeTransition,
            }}
          />
        </div>
        <FlowSwitcher active={flow} onSelect={pickFlow} />
      </div>
    )
  }

  return (
    <div className="h-screen w-full flex items-center justify-center overflow-hidden no-tap-highlight p-4">
      <FlowMenu active={flow} onSelect={pickFlow} />
      {/* Narrow windows hide the side dropdown; the edge tab stands in for it. */}
      <div className="min-[960px]:hidden">
        <FlowSwitcher active={flow} onSelect={pickFlow} />
      </div>
      <div
        style={{
          width: DEVICE_W * scale,
          height: DEVICE_H * scale,
          position: 'relative',
        }}
      >
        <div
          style={{
            width: DEVICE_W,
            height: DEVICE_H,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <PhoneFrame>
            <div id="phone-screen" className="h-full w-full flex flex-col">
              <div style={{ background: chrome.top, transition: chromeTransition }}>
                <StatusBar theme={chrome.dark ? 'dark' : 'light'} />
              </div>
              {screens}
              <div style={{ background: chrome.bottom, transition: chromeTransition }}>
                <HomeIndicator theme={chrome.dark ? 'dark' : 'light'} />
              </div>
            </div>
          </PhoneFrame>
        </div>
      </div>
    </div>
  )
}

/* ────────────────────────────────────────────────────────────
   Prototype controls (outside the phone)
   A dropdown of flows. Picking one jumps to the start of that flow.
   ──────────────────────────────────────────────────────────── */

type Flow = 'onboarding' | 'transfer' | 'passcode' | 'login' | 'settings' | 'savings'

const FLOWS: { id: Flow; label: string; hint: string }[] = [
  { id: 'onboarding', label: 'Onboarding', hint: 'Sign-up, from Welcome' },
  { id: 'transfer', label: 'Transfer', hint: 'Send money, from Home' },
  { id: 'savings', label: 'Savings', hint: 'Mudarabah savings · PIN 0000 (2222 fails any savings action)' },
  { id: 'passcode', label: 'Passcode', hint: 'Set up a passcode' },
  { id: 'login', label: 'Login', hint: 'Passcode 135790, or the one you set' },
  { id: 'settings', label: 'Settings', hint: 'Change or reset passcode · password Parkway@123' },
]

function initialOutcome(): Outcome {
  try {
    const o = new URLSearchParams(window.location.search).get('outcome')
    if (o === 'success' || o === 'pending' || o === 'failed') return o
  } catch {
    /* ignore */
  }
  return 'success'
}

function FlowMenu({ active, onSelect }: { active: Flow; onSelect: (f: Flow) => void }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const current = FLOWS.find((f) => f.id === active) ?? FLOWS[0]

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="hidden min-[960px]:flex fixed left-6 top-1/2 -translate-y-1/2 w-[232px] flex-col gap-2 font-manrope">
      <p className="pl-1 font-bold text-[11px] uppercase tracking-[0.06em] text-parkway-grey02">Flow</p>
      <div className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="w-full h-11 pl-3.5 pr-3 rounded-[12px] bg-white/90 backdrop-blur border border-black/5 shadow-[0_12px_32px_-18px_rgba(0,0,0,0.25)] flex items-center justify-between gap-2 active:scale-[0.99] transition-transform"
        >
          <span className="font-bold text-[13px] text-parkway-grey10">{current.label}</span>
          <svg
            viewBox="0 0 16 16"
            className="size-4 text-parkway-grey02"
            fill="none"
            aria-hidden
            style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 260ms var(--ease-travel)' }}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* The list stays mounted and drops from the button's edge. */}
        <div
          role="listbox"
          aria-label="Prototype flow"
          inert={!open}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-10 rounded-[12px] bg-white border border-black/5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.28)] p-1"
          style={{
            opacity: open ? 1 : 0,
            transform: open ? 'none' : 'translate3d(0,-6px,0) scale(0.98)',
            transformOrigin: 'top center',
            pointerEvents: open ? 'auto' : 'none',
            transition: 'opacity 180ms ease, transform 260ms var(--ease-arrive)',
          }}
        >
          <FlowOptions
            active={active}
            onPick={(f) => {
              setOpen(false)
              onSelect(f)
            }}
          />
        </div>
      </div>
    </div>
  )
}

function FlowOptions({ active, onPick }: { active: Flow; onPick: (f: Flow) => void }) {
  return (
    <>
      {FLOWS.map((f) => {
        const on = f.id === active
        return (
          <button
            key={f.id}
            type="button"
            role="option"
            aria-selected={on}
            onClick={() => onPick(f.id)}
            className="w-full rounded-[9px] px-3 py-2 flex items-center justify-between gap-3 text-left hover:bg-parkway-grey06 transition-colors"
            style={{ background: on ? '#FEF5F1' : undefined }}
          >
            <span className="flex flex-col">
              <span className="font-bold text-[13px] leading-[1.35]" style={{ color: on ? '#C77756' : '#1F1F1F' }}>
                {f.label}
              </span>
              <span className="font-medium text-[11px] leading-[1.4] text-parkway-grey02">{f.hint}</span>
            </span>
            {on && (
              <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-[#C77756]" fill="none" aria-hidden>
                <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        )
      })}
    </>
  )
}

const TAB_KEY = 'pw.flowTabY'
const TAB_H = 52

/**
 * The flow picker where the side dropdown doesn't fit (phones, narrow
 * windows): a small tab on the right edge that opens the list as a sheet.
 * Drag the tab up or down if it sits over something.
 */
function FlowSwitcher({ active, onSelect }: { active: Flow; onSelect: (f: Flow) => void }) {
  const [open, setOpen] = useState(false)
  // Tab position as a fraction of the window height.
  const [y, setY] = useState(() => {
    try {
      const v = Number(window.localStorage.getItem(TAB_KEY))
      return v > 0 && v < 1 ? v : 0.42
    } catch {
      return 0.42
    }
  })
  const drag = useRef<{ startY: number; startFrac: number; moved: boolean } | null>(null)
  const justDragged = useRef(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const clampFrac = (f: number) => {
    const h = window.innerHeight
    const min = 70 / h
    const max = (h - TAB_H - 90) / h
    return Math.min(Math.max(f, min), max)
  }

  return (
    <>
      <button
        type="button"
        aria-label="Switch prototype flow"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { startY: e.clientY, startFrac: y, moved: false }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dy = e.clientY - d.startY
          if (!d.moved && Math.abs(dy) < 6) return
          d.moved = true
          setY(clampFrac(d.startFrac + dy / window.innerHeight))
        }}
        onPointerUp={() => {
          const d = drag.current
          drag.current = null
          if (!d?.moved) return
          // A drag isn't a tap: skip the click that follows it.
          justDragged.current = true
          try {
            window.localStorage.setItem(TAB_KEY, String(y))
          } catch {
            /* storage unavailable: the tab just won't remember */
          }
        }}
        onPointerCancel={() => {
          drag.current = null
        }}
        onClick={() => {
          if (justDragged.current) {
            justDragged.current = false
            return
          }
          setOpen(true)
        }}
        className="fixed right-0 z-50 w-[26px] rounded-l-[12px] bg-[#121212]/80 backdrop-blur flex items-center justify-center touch-none select-none shadow-[0_8px_24px_-10px_rgba(0,0,0,0.5)] active:bg-[#121212]"
        style={{ top: `${clampFrac(y) * 100}%`, height: TAB_H }}
      >
        {/* Three stacked lines: "flows" */}
        <svg viewBox="0 0 12 16" className="w-3 h-4" fill="none" aria-hidden>
          <path d="M2 4h8M2 8h8M2 12h8" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <div
        className="fixed inset-0 z-[60] font-manrope"
        inert={!open}
        aria-hidden={!open}
        style={{ pointerEvents: open ? 'auto' : 'none' }}
      >
        <div
          className="absolute inset-0 bg-black/40"
          onClick={() => setOpen(false)}
          style={{ opacity: open ? 1 : 0, transition: 'opacity 260ms ease' }}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Prototype flow"
          className="absolute inset-x-0 bottom-0 rounded-t-[20px] bg-white px-3 pt-2"
          style={{
            paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)',
            transform: open ? 'none' : 'translate3d(0,100%,0)',
            transition: open ? 'transform 420ms var(--ease-nav)' : 'transform 300ms var(--ease-travel)',
          }}
        >
          <div className="mx-auto mb-3 h-[5px] w-10 rounded-full bg-parkway-grey05" />
          <p className="px-3 pb-2 font-bold text-[11px] uppercase tracking-[0.06em] text-parkway-grey02">Prototype flow</p>
          <div role="listbox" aria-label="Prototype flow" className="flex flex-col gap-0.5">
            <FlowOptions
              active={active}
              onPick={(f) => {
                setOpen(false)
                onSelect(f)
              }}
            />
          </div>
        </div>
      </div>
    </>
  )
}
