/**
 * Targeted savings (goals) on or off.
 *
 * Off for the Save-Anytime-only demo: no Add a Goal, no goal banner, no
 * goal pots, no moving between pots. Everything goals need is still in the
 * code. To bring goals back for everyone, set GOALS_DEFAULT to true.
 * Either way, ?goals=on or ?goals=off in the link overrides it.
 */
const GOALS_DEFAULT = false

function readGoals() {
  try {
    const v = new URLSearchParams(window.location.search).get('goals')
    if (v === 'on') return true
    if (v === 'off') return false
  } catch {
    /* ignore */
  }
  return GOALS_DEFAULT
}

export const GOALS_ENABLED = readGoals()
