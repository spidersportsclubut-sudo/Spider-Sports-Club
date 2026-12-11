import { FAQS, type Faq } from './config'

/**
 * Guided FAQ matching — keyword scoring only, no AI-generated text.
 * Normalizes the visitor's question (lowercase, accents stripped),
 * scores each FAQ by the total length of its matched keywords — so a
 * specific hit like "meet and play" beats a generic one like "pay" —
 * and returns the highest-scoring FAQ. Returns null when nothing
 * matches, so the widget can say plainly that it doesn't have that
 * answer yet and capture the question for the club team.
 */
export function matchFaq(question: string): Faq | null {
  const normalized = question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!normalized) return null

  let best: Faq | null = null
  let bestScore = 0
  for (const faq of FAQS) {
    let score = 0
    for (const keyword of faq.keywords) {
      if (normalized.includes(keyword)) score += keyword.length
    }
    if (score > bestScore) {
      bestScore = score
      best = faq
    }
  }
  return best
}
