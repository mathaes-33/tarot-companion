import { type JournalEntry, type DrawnCard, type TarotCard, type Interpretation, type AlmanacInfo } from '../types.ts';

function isObject(val: any): val is Record<string, any> {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function isValidTarotCard(card: any): card is TarotCard {
  if (!isObject(card)) return false;
  if (typeof card.id !== 'string') return false;
  if (typeof card.name !== 'string') return false;
  if (card.arcana !== 'Major' && card.arcana !== 'Minor') return false;
  if (!['Wands', 'Cups', 'Swords', 'Pentacles', 'None'].includes(card.suit)) return false;
  return true;
}

function isValidDrawnCard(drawnCard: any): drawnCard is DrawnCard {
  if (!isObject(drawnCard)) return false;
  if (!isValidTarotCard(drawnCard.card)) return false;
  if (typeof drawnCard.reversed !== 'boolean') return false;
  if (typeof drawnCard.position !== 'string') return false;
  if (drawnCard.imageUrl !== undefined && typeof drawnCard.imageUrl !== 'string') return false;
  return true;
}

function isValidInterpretation(interpretation: any): interpretation is Interpretation {
  if (!isObject(interpretation)) return false;
  if (typeof interpretation.outer !== 'string') return false;
  if (typeof interpretation.inner !== 'string') return false;
  if (!Array.isArray(interpretation.whispers) || !interpretation.whispers.every(w => typeof w === 'string')) return false;
  return true;
}

function isValidAlmanacInfo(almanac: any): almanac is AlmanacInfo {
  if (!isObject(almanac)) return false;
  if (typeof almanac.lunarPhase !== 'string') return false;
  if (typeof almanac.season !== 'string') return false;
  if (almanac.holiday !== null && typeof almanac.holiday !== 'string') return false;
  return true;
}

export function isValidJournalEntry(entry: any): entry is JournalEntry {
  if (!isObject(entry)) return false;
  if (typeof entry.id !== 'string') return false;
  if (typeof entry.dateISO !== 'string') return false;
  if (entry.question !== undefined && typeof entry.question !== 'string') return false;
  if (!Array.isArray(entry.drawnCards) || !entry.drawnCards.every(isValidDrawnCard)) return false;
  if (typeof entry.impression !== 'string') return false;
  if (!isValidInterpretation(entry.interpretation)) return false;
  if (!isValidAlmanacInfo(entry.almanac)) return false;
  if (typeof entry.createdAt !== 'string') return false;
  return true;
}
