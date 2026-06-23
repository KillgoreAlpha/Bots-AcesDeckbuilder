/**
 * Deck Comparison Utilities
 * Helper functions for comparing multiple decks
 */

interface DeckCard {
  id: number;
  cardType: string;
  cardNumber: string;
  cardName?: string;
  quantity: number;
  cost?: number;
  buildPoint?: number;
}

interface Deck {
  id: string;
  title: string;
  pilotRank: number;
  buildPoints: number;
  totalCards: number;
  deckCards: DeckCard[];
}

interface CardComparison {
  cardNumber: string;
  cardName: string;
  cardType: string;
  cost: number;
  deckIds: string[];
  quantities: Record<string, number>;
}

interface ComparisonResult {
  decks: Deck[];
  commonCards: CardComparison[];
  uniqueCards: Record<string, CardComparison[]>;
  statistics: ComparisonStatistics;
}

interface ComparisonStatistics {
  overlapPercentage: number;
  totalUniqueCards: number;
  avgBuildPoints: number;
  avgCards: number;
  cardTypeDistribution: Record<string, Record<string, number>>;
  buildPointAllocation: Record<string, Record<string, number>>;
}

/**
 * Calculate card overlap between decks
 */
export function calculateCardOverlap(decks: Deck[]): {
  common: CardComparison[];
  unique: Record<string, CardComparison[]>;
} {
  // Group all cards by cardNumber
  const cardMap = new Map<string, CardComparison>();

  decks.forEach((deck) => {
    deck.deckCards.forEach((card) => {
      const existing = cardMap.get(card.cardNumber);
      
      if (existing) {
        // Card exists in another deck
        if (!existing.deckIds.includes(deck.id)) {
          existing.deckIds.push(deck.id);
        }
        existing.quantities[deck.id] = (existing.quantities[deck.id] || 0) + card.quantity;
      } else {
        // First time seeing this card
        cardMap.set(card.cardNumber, {
          cardNumber: card.cardNumber,
          cardName: card.cardName || '',
          cardType: card.cardType,
          cost: card.cost || card.buildPoint || 0,
          deckIds: [deck.id],
          quantities: { [deck.id]: card.quantity },
        });
      }
    });
  });

  // Separate common (in 2+ decks) from unique (in 1 deck)
  const common: CardComparison[] = [];
  const unique: Record<string, CardComparison[]> = {};

  // Initialize unique arrays for each deck
  decks.forEach((deck) => {
    unique[deck.id] = [];
  });

  cardMap.forEach((card) => {
    if (card.deckIds.length >= 2) {
      common.push(card);
    } else {
      // Only in one deck
      const deckId = card.deckIds[0];
      unique[deckId].push(card);
    }
  });

  return { common, unique };
}

/**
 * Calculate comparison statistics
 */
export function calculateStatistics(
  decks: Deck[],
  commonCards: CardComparison[],
  uniqueCards: Record<string, CardComparison[]>
): ComparisonStatistics {
  // Calculate overlap percentage
  const totalUniqueCards = Object.values(uniqueCards)
    .flat()
    .length;
  
  const totalCards = commonCards.length + totalUniqueCards;
  const overlapPercentage = totalCards > 0
    ? (commonCards.length / totalCards) * 100
    : 0;

  // Calculate averages
  const avgBuildPoints = decks.reduce((sum, d) => sum + d.buildPoints, 0) / decks.length;
  const avgCards = decks.reduce((sum, d) => sum + d.totalCards, 0) / decks.length;

  // Card type distribution per deck
  const cardTypeDistribution: Record<string, Record<string, number>> = {};
  decks.forEach((deck) => {
    cardTypeDistribution[deck.id] = {};
    deck.deckCards.forEach((card) => {
      const type = card.cardType;
      cardTypeDistribution[deck.id][type] = (cardTypeDistribution[deck.id][type] || 0) + card.quantity;
    });
  });

  // Build point allocation by card type per deck
  const buildPointAllocation: Record<string, Record<string, number>> = {};
  decks.forEach((deck) => {
    buildPointAllocation[deck.id] = {};
    deck.deckCards.forEach((card) => {
      const type = card.cardType;
      const cost = (card.cost || card.buildPoint || 0) * card.quantity;
      buildPointAllocation[deck.id][type] = (buildPointAllocation[deck.id][type] || 0) + cost;
    });
  });

  return {
    overlapPercentage: parseFloat(overlapPercentage.toFixed(1)),
    totalUniqueCards,
    avgBuildPoints: parseFloat(avgBuildPoints.toFixed(1)),
    avgCards: parseFloat(avgCards.toFixed(1)),
    cardTypeDistribution,
    buildPointAllocation,
  };
}

/**
 * Compare multiple decks
 */
export function compareDecks(decks: Deck[]): ComparisonResult {
  const { common, unique } = calculateCardOverlap(decks);
  const statistics = calculateStatistics(decks, common, unique);

  return {
    decks,
    commonCards: common,
    uniqueCards: unique,
    statistics,
  };
}

/**
 * Export comparison to JSON
 */
export function exportComparisonJSON(comparison: ComparisonResult): string {
  return JSON.stringify(comparison, null, 2);
}

/**
 * Export comparison to CSV
 */
export function exportComparisonCSV(comparison: ComparisonResult): string {
  const lines: string[] = [];

  // Header
  const deckTitles = comparison.decks.map((d) => d.title);
  lines.push(`Card,Type,${deckTitles.join(',')}`);

  // Common cards
  lines.push('\nCommon Cards');
  comparison.commonCards.forEach((card) => {
    const quantities = comparison.decks.map((deck) => card.quantities[deck.id] || 0);
    lines.push(`${card.cardName},${card.cardType},${quantities.join(',')}`);
  });

  // Unique cards per deck
  comparison.decks.forEach((deck) => {
    const uniqueCards = comparison.uniqueCards[deck.id] || [];
    if (uniqueCards.length > 0) {
      lines.push(`\nUnique to ${deck.title}`);
      uniqueCards.forEach((card) => {
        const quantities = comparison.decks.map((d) =>
          d.id === deck.id ? card.quantities[deck.id] : 0
        );
        lines.push(`${card.cardName},${card.cardType},${quantities.join(',')}`);
      });
    }
  });

  return lines.join('\n');
}

/**
 * Generate comparison summary text
 */
export function generateComparisonSummary(comparison: ComparisonResult): string {
  const { decks, commonCards, uniqueCards, statistics } = comparison;

  const lines: string[] = [];
  lines.push('# Deck Comparison Summary\n');

  // Decks being compared
  lines.push('## Decks');
  decks.forEach((deck, index) => {
    lines.push(
      `${index + 1}. **${deck.title}** - Rank ${deck.pilotRank}, ${deck.buildPoints} BP, ${deck.totalCards} cards`
    );
  });
  lines.push('');

  // Statistics
  lines.push('## Statistics');
  lines.push(`- Card Overlap: ${statistics.overlapPercentage}%`);
  lines.push(`- Common Cards: ${commonCards.length}`);
  lines.push(`- Total Unique Cards: ${statistics.totalUniqueCards}`);
  lines.push(`- Average Build Points: ${statistics.avgBuildPoints}`);
  lines.push(`- Average Cards: ${statistics.avgCards}`);
  lines.push('');

  // Common cards
  if (commonCards.length > 0) {
    lines.push('## Common Cards');
    commonCards.forEach((card) => {
      const quantityStr = decks
        .map((deck) => `${deck.title}: ${card.quantities[deck.id] || 0}`)
        .join(', ');
      lines.push(`- **${card.cardName}** (${card.cardType}): ${quantityStr}`);
    });
    lines.push('');
  }

  // Unique cards per deck
  decks.forEach((deck) => {
    const unique = uniqueCards[deck.id] || [];
    if (unique.length > 0) {
      lines.push(`## Unique to ${deck.title}`);
      unique.forEach((card) => {
        lines.push(`- **${card.cardName}** (${card.cardType}) x${card.quantities[deck.id]}`);
      });
      lines.push('');
    }
  });

  return lines.join('\n');
}

/**
 * Validate deck IDs
 */
export function validateDeckIds(deckIds: string[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!Array.isArray(deckIds)) {
    errors.push('Deck IDs must be an array');
  } else {
    if (deckIds.length < 2) {
      errors.push('Must compare at least 2 decks');
    }
    if (deckIds.length > 4) {
      errors.push('Cannot compare more than 4 decks');
    }
    if (new Set(deckIds).size !== deckIds.length) {
      errors.push('Duplicate deck IDs provided');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format overlap percentage for display
 */
export function formatOverlapPercentage(percentage: number): string {
  if (percentage >= 75) return 'Very High';
  if (percentage >= 50) return 'High';
  if (percentage >= 25) return 'Moderate';
  return 'Low';
}

/**
 * Get color for overlap percentage
 */
export function getOverlapColor(percentage: number): string {
  if (percentage >= 75) return 'text-red-600';
  if (percentage >= 50) return 'text-orange-600';
  if (percentage >= 25) return 'text-yellow-600';
  return 'text-green-600';
}

/**
 * Calculate similarity score between two decks (0-100)
 */
export function calculateSimilarityScore(deck1: Deck, deck2: Deck): number {
  // Create card sets
  const cards1 = new Set(deck1.deckCards.map((c) => c.cardNumber));
  const cards2 = new Set(deck2.deckCards.map((c) => c.cardNumber));

  // Calculate Jaccard similarity
  const intersection = new Set(Array.from(cards1).filter((x) => cards2.has(x)));
  const union = new Set([...Array.from(cards1), ...Array.from(cards2)]);

  const similarity = (intersection.size / union.size) * 100;
  return parseFloat(similarity.toFixed(1));
}
