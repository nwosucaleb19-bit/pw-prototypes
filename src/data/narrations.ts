import SUGGESTIONS from './narrationSuggestions.json'

export type NarrationMatch = {
  narration: string
  /** Where the typed text sits inside the narration, for the bold highlight. */
  start: number
  end: number
}

/** How many pills to offer at once; the row scrolls sideways. */
const MAX_MATCHES = 20

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()

/**
 * Suggestions for what's been typed so far. Narrations that start with it
 * come first, then ones with a later word that starts with it ("fee" finds
 * "Booking fee"). Shorter narrations rank higher within each group.
 */
export function matchNarrations(typed: string): NarrationMatch[] {
  const q = normalize(typed)
  if (!q) return []
  const ranked: { m: NarrationMatch; rank: number }[] = []
  for (const s of SUGGESTIONS) {
    const key = s.searchKey
    let at = key.startsWith(q) ? 0 : -1
    let rank = 0
    if (at < 0) {
      // A later word that starts with the query.
      for (let i = key.indexOf(q, 1); i > 0; i = key.indexOf(q, i + 1)) {
        if (key[i - 1] === ' ' || key[i - 1] === '-') {
          at = i
          rank = 1
          break
        }
      }
    }
    if (at >= 0) ranked.push({ m: { narration: s.narration, start: at, end: at + q.length }, rank })
  }
  ranked.sort(
    (a, b) =>
      a.rank - b.rank ||
      a.m.narration.length - b.m.narration.length ||
      a.m.narration.localeCompare(b.m.narration),
  )
  return ranked.slice(0, MAX_MATCHES).map((r) => r.m)
}
