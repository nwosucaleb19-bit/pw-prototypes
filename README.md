# Parkway Wallet — Send flow prototype

Interactive prototype of the "Send To Parkway Wallet" screen, implemented from the Figma design.

## Stack
- Vite + React 19 + TypeScript
- Tailwind CSS 3

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173.

## Build
```bash
npm run build
```
Static output lands in `dist/`.

## Notable interactions
- Editable amount field (formats on blur).
- Preset-amount chips sync with the amount.
- Description suggestions: once the user types, a sideways-scrolling row of matching narrations appears (from `src/data/narrationSuggestions.json`), with the typed part in bold. Tapping one fills the field.
- Every code and PIN entry uses the same round keypad as the passcode screens.
- When the entered amount exceeds the wallet balance and the user taps **Confirm**, the Wallet Balance pill shakes and `navigator.vibrate()` fires a short haptic buzz (on devices that support it).

## Onboarding flow (`feature/onboarding`)
The app now opens on the onboarding flow; add `?start=home` to the URL to go straight to Home and the transfer flow.

Welcome → Phone number → Verify code (step 1) → BVN / NIN choice → BVN or NIN verification (step 2) → Address + details sheet (step 3) → Face verification (step 4) → Create password (step 5) → Set PIN → Confirm PIN (step 6) → Home.

- The stepper's new segment fills when you arrive at a new step.
- Buttons stay disabled until the step is valid. Tapping one early shakes the missing field (with haptics), like the transfer flow's checks.
- BVN/NIN: **Confirm** looks the number up. On a match, the Address step opens. After the address is filled in, **Continue** shows the *Details Confirmation* sheet (masked name, phone, email). Confirm moves on to face verification.
- State / LGA use a searchable bottom sheet. Changing the state clears the LGA.
- Face verification: a tips sheet, then three prompts (come closer, closer again, smile), then a success sheet. It uses the device camera, or simulates the scan if no camera is available.
- Create password: a strength meter and rule checklist appear as you type, plus a match tick on confirm.
- PIN: easy PINs are refused. A mismatch on confirm shakes and clears.
- Passcode: 1.5s after onboarding lands on the dashboard, a "Secure your Wallet" prompt rises over it. Its keycap illustration presses keys at random. **Set Passcode** → enter 6 digits → confirm them (a mismatch shakes and clears) → "Your Passcode has been created!" → **Go to Dashboard**. Open `?start=passcode` to jump straight to the prompt.
- Login (returning user): "Hi, Caleb" with a 6-digit passcode, `135790` (or the passcode set in the Passcode flow). Each wrong try counts down "N attempts left"; at 2 left Face ID is withdrawn; the 5th wrong try locks the account (lock sheet → **Go Back** to the password login). Face ID shows the scan panel, then logs in. **Not you? Log out** opens the phone/email + password login. Open `?start=login` to jump straight there.
- Settings: the **More** tab in the bottom nav switches to the More list (Home switches back). **Security** opens the Security page, where the Face or Touch ID switch toggles. **Logout** returns to the passcode login, and other rows show a "not in this prototype yet" note. Open `?start=settings` to jump straight there.
- Change Passcode (Security): enter the current passcode (`135790`, or whichever you set). Five wrong tries lock the keypad and point at the reset. Next, a 4-digit code sent to the phone and email (`0000` is rejected). Then enter a new passcode, which can't be the current one or an easy pattern, and confirm it. The success sheet leads back to Security, and the new passcode is the one login checks.
- Forgot passcode? (under the dots on the current-passcode step) resets it in two steps: the same code sent to the phone and email, then the login password `Parkway@123`. Three wrong passwords log the user out to the password login. Then set and confirm the new passcode as above.
- Mudarabah Savings: **Savings** on Home (it replaced Loans) opens the intro, with the animated hourglass and How it works. **Get Started** shows the terms. **Start Saving** stays off until the agreement box is ticked, and tapping it early shakes the box. Then comes the transaction PIN (`0000`) and **You're all Set!**, which leads to the empty savings dashboard. There, the eye hides the amounts and **?** opens How Mudarabah Savings Works. **Withdraw** opens the withdraw sheet (below), and the other actions show a "not in this prototype yet" note. Once the wallet is created, Savings opens straight on the dashboard. Open `?start=savings` to jump to the intro.
- Save Anytime top up: everything reads ₦0.00 until the first top up. Tap the **Save Anytime** card for the pot's own dashboard, then **Top Up**. Pick or type an amount: the minimum is ₦100, and it can't be more than the ₦300,000.00 wallet balance. **How do you want to pay?** opens Select Funding Account, and From Linked Accounts shows No Accounts Linked. **Proceed** shows the check, **Top Up Savings** asks for the PIN (`0000`), then comes Top Up Successful. **Done** returns to the dashboard you started from. The pot, Total Saved and Recent Activities show the new money, and it comes out of the wallet balance.
- Create a savings goal: **Add a Goal** (or the banner's **Create a goal**) on the savings dashboard. Step 1 picks what you're saving for and names the goal. Step 2 sets the target amount and target date (a date picker; the month title switches to a month grid for far-off dates). **Enable Auto Savings** (its **?** explains it) adds a frequency, a start date and time, an end date, and how much each time (from ₦100, or a pill). The goal then starts with its auto save running (the tile shows **ON**). The start uses the date-and-time picker: **Choose** without a time asks for one, and **Select Time** opens hour, minute and AM/PM wheels. The end date follows the target date unless you change it. **Next** shows the check (with the auto-save schedule spelled out), then the PIN: `0000` gives Goal Created and adds the goal to Active Pots at ₦0.00, and `2222` gives No Goal Created. In Active Pots, a goal's card shows its category tag and "out of ₦500k"-style target. A goal opens its own dashboard: Total Balance with its target and expected profit (15% a year after tax, up to the target date), Top Up and Auto Save, and Recent Activities. Open `?start=goal` to jump straight into Create a Goal.
- Move money: **Move** on the Save Anytime dashboard opens Move Money, with Save Anytime in From. Tap To for **Select from Pots**, enter an amount (or **Send All**), and the green strip shows what's left after the move. Over the balance turns the field red. The arrows between the cards swap From and To. **Proceed** shows the check, **Move Money** asks for the PIN: `0000` gives Move Successful (the money moves, and both pots log "Move Funds", red in the pot it left), `2222` gives Move Failed. Moving from an empty pot brings down "You cannot send from a pot that is empty". With no other pot yet, To is greyed out and **Create New Pot** runs Create a Pot inside the same sheet (category and name, target, the check, then the PIN). **Done** on Goal Created returns to Move Money, where To can now pick the new pot.
- Withdraw from the main savings dashboard: **Withdraw** asks you to **Select from Pot** first. In Select from Pots, Save Anytime is the one you can pick; goals that haven't met their target are greyed out, and tapping one says "You cannot withdraw from this pot until target is met" (a goal becomes withdrawable once its balance reaches its target). An empty pot says "You cannot withdraw from an empty pot". After picking, the amount, check, PIN and result are as below, and **Done** returns to the main dashboard.
- Withdraw: **Withdraw** on the Save Anytime dashboard opens the Withdraw sheet. The pot is shown with its balance, and you enter an amount or tap **Select All**. The green strip shows what's left, and over the balance turns the field red. **Proceed** shows the check (Amount Withdraw, Pot, Remaining Bal. After), then **Withdraw** asks for the PIN. `0000` gives Withdrawal Successful: the money leaves the pot, lands in the spending wallet, and a red "Withdrawal" line joins Recent Activities. `2222` gives Withdrawal Failed. An empty pot brings down "You cannot withdraw from a pot that is empty".
- Auto save: **Auto Save** on the Save Anytime dashboard, or on any goal's dashboard, sets one up for that pot ("Auto-Save for Hajj trip"). A goal's auto save can't end after the goal's target date. Pick a frequency, a start date and time (the time is required), an optional end date, and an amount (from ₦100, or a pill). **Next** shows the check with the schedule spelled out, then the PIN: `0000` gives Auto Save Successful and the tile shows **ON**; `2222` gives Auto Save Failed. With one running, the tile opens **Auto Save Status** (status, amount, pot, frequency, start, next deposit, end). **Pause** asks first, then the PIN: Auto Save Paused, and the tile shows the pause badge. On a paused one, **Resume** does the same and gives Auto Save Resumed!. **Edit** reopens the form filled in, and its check saves straight away with **Edit Successful!**. **Cancel** asks, takes the PIN, and removes the auto save.
- Quick-amount pills across the prototype (transfer, savings top up) are one shared component, `src/components/AmountPresets.tsx`, sized per design (compact for transfer, large for the top up).
- A **Flow** menu jumps to the start of Onboarding, Transfer, Savings, Passcode, Login or Settings. On wide screens it's a dropdown beside the phone; on phones and narrow windows, it's the tab on the right edge.
- Test inputs: OTP `0000` is rejected, and a BVN/NIN starting `000` has no record. In the transfer flow, PIN `0000` succeeds, `1111` stays pending and `2222` fails.

### Resume signup
Progress is saved on the device as the user moves through onboarding. Reopening the app mid-signup lands on **Glad to have you back!**, which shows the steps as done, current or locked. Review re-opens the BVN/NIN details, Edit opens a pre-filled address form, and Continue jumps to the current step. Start Again asks first, then clears the identity and address details and restarts from BVN/NIN. The phone stays verified. Finishing the PIN step, or tapping Create Account on Welcome, clears saved progress. On wide screens, the panel's **Returning user (resume)** button simulates someone who left at Liveness.

### Home
Updated to the new dashboard (Marcus, ₦500.00) with a **Complete your profile** row. Tapping a task ticks it off and raises the count; Hide slides it away.

### OTP edge cases
- When the 2:00 timer runs out, **Get a voice call** appears under Resend OTP. Add `?otpTimer=5` to the URL to see it sooner.
- A phone number ending `0000` already has a wallet. After its code is verified, the **You already have a Parkway Wallet account** sheet appears instead of continuing.

### Progress sheet
Tapping the stepper on any onboarding screen opens **Your sign-up progress**: done steps are ticked, the current one is outlined, and the rest are locked. Review shows the BVN/NIN details, Edit jumps back to the address, and **Back to …** closes the sheet.

### Failure and offline sheets
- **BVN/NIN Verification Failed:** a number starting `000` has no record. Retry clears the field; Go Back returns to the BVN/NIN choice.
- **Face Verification Failed:** turn on **Face check fails** in the panel. The first scan fails, and Retry rescans (and passes). Go Back returns to the face intro.
- **You're offline — we'll keep your details:** appears on any onboarding submit when the browser goes offline, or with **Simulate offline** on. Retry re-sends once you're back online, or shakes if you're still offline. Go Back closes the sheet with every field kept.
