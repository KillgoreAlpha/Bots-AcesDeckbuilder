import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { getCardImagePath } from '../lib/cardImages';

interface CardPopularityProps {
  initialCardType?: string;
  limit?: number;
}

interface PopularCard {
  cardNumber: string;
  cardType: string;
  totalDecks: number;
  totalCopies: number;
  avgCopiesPerDeck: number;
  card: {
    name: string;
    cost?: number;
    buildPoint?: number;
    type?: string;
    subType?: string;
  };
}

interface CardPopularityResponse {
  cards: PopularCard[];
  meta: {
    total: number;
    limit: number;
    cardType: string | null;
    sortBy: string;
  };
  globalStats: {
    totalDecks: number;
    totalCards: number;
    avgCardsPerDeck: number;
  };
  cardTypeDistribution: Array<{
    cardType: string;
    count: number;
    percentage: number;
  }>;
}

const CARD_TYPES = ['all', 'weapon', 'attack', 'sub_system', 'skill', 'terrain'];
const SORT_OPTIONS = [
  { value: 'totalDecks', label: 'Most Used in Decks' },
  { value: 'totalCopies', label: 'Most Copies' },
  { value: 'avgCopiesPerDeck', label: 'Avg Copies per Deck' },
];

const CardPopularity: React.FC<CardPopularityProps> = ({ 
  initialCardType = 'all',
  limit = 20 
}) => {
  const [data, setData] = useState<CardPopularityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cardType, setCardType] = useState(initialCardType);
  const [sortBy, setSortBy] = useState('totalDecks');

  useEffect(() => {
    const fetchPopularCards = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          limit: limit.toString(),
          sortBy,
        });
        
        if (cardType !== 'all') {
          params.append('cardType', cardType);
        }

        const response = await fetch(`/api/analytics/cards/popular?${params}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch popular cards');
        }
        
        const result = await response.json();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchPopularCards();
  }, [cardType, sortBy, limit]);

  const getCardImage = (card: PopularCard) => getCardImagePath(card.cardNumber, 'png', card.cardType);

  const formatCardType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  if (loading) {
    return (
      <div className="bg-cs-surface rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-cs-raised rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-20 h-28 bg-cs-raised rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-cs-raised rounded w-3/4"></div>
                  <div className="h-3 bg-cs-raised rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-red-800 rounded-lg p-4">
        <p className="text-red-400">Error loading popular cards: {error}</p>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-cs-surface rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-cs-ghost mb-2">
              Card Type
            </label>
            <select
              value={cardType}
              onChange={(e) => setCardType(e.target.value)}
              className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {CARD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type === 'all' ? 'All Cards' : formatCardType(type)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-cs-ghost mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Global Stats */}
      <div className="bg-cs-surface rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-cs-fg mb-4">Global Statistics</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-cs-blue">
              {data.globalStats.totalDecks}
            </div>
            <div className="text-sm text-cs-ghost">Total Decks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {data.globalStats.totalCards}
            </div>
            <div className="text-sm text-cs-ghost">Unique Cards</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {data.globalStats.avgCardsPerDeck.toFixed(1)}
            </div>
            <div className="text-sm text-cs-ghost">Avg Cards/Deck</div>
          </div>
        </div>
      </div>

      {/* Card Type Distribution */}
      {data.cardTypeDistribution.length > 0 && (
        <div className="bg-cs-surface rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-cs-fg mb-4">Card Type Distribution</h3>
          <div className="space-y-2">
            {data.cardTypeDistribution.map((dist) => (
              <div key={dist.cardType} className="flex items-center gap-3">
                <div className="w-32 text-sm text-cs-ghost capitalize">
                  {formatCardType(dist.cardType)}
                </div>
                <div className="flex-1">
                  <div className="w-full bg-cs-raised rounded-full h-6 relative">
                    <div
                      className="bg-cs-blue h-6 rounded-full transition-all duration-300"
                      style={{ width: `${dist.percentage}%` }}
                    ></div>
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-cs-ghost">
                      {dist.count} ({dist.percentage.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Popular Cards List */}
      <div className="bg-cs-surface rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-cs-fg mb-4">
          Popular Cards
          <span className="text-sm font-normal text-cs-dim ml-2">
            ({data.cards.length} of {data.meta.total})
          </span>
        </h3>
        <div className="space-y-4">
          {data.cards.map((card, index) => (
            <div
              key={card.cardNumber}
              className="flex gap-4 p-4 rounded-lg border border-cs-border hover:border-cs-blue hover:bg-cs-panel transition-colors"
            >
              {/* Card Image */}
              <div className="shrink-0">
                <div className="relative w-20 h-28 bg-cs-surface rounded overflow-hidden">
                  <Image
                    src={getCardImage(card)}
                    alt={card.card.name}
                    fill
                    style={{ objectFit: "cover" }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/placeholder.png';
                    }}
                  />
                </div>
              </div>

              {/* Card Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-cs-dim">
                        #{index + 1}
                      </span>
                      <h4 className="text-lg font-semibold text-cs-fg truncate">
                        {card.card.name}
                      </h4>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-cs-ghost mb-2">
                      <span className="capitalize">{formatCardType(card.cardType)}</span>
                      <span>•</span>
                      <span className="font-mono">{card.cardNumber}</span>
                      {card.card.cost !== undefined && (
                        <>
                          <span>•</span>
                          <span>Cost: {card.card.cost}</span>
                        </>
                      )}
                      {card.card.buildPoint !== undefined && (
                        <>
                          <span>•</span>
                          <span>BP: {card.card.buildPoint}</span>
                        </>
                      )}
                    </div>
                    {card.card.type && (
                      <div className="text-sm text-cs-dim">
                        Type: {card.card.type}
                        {card.card.subType && ` - ${card.card.subType}`}
                      </div>
                    )}
                  </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-cs-border">
                  <div className="text-center">
                    <div className="text-xl font-bold text-cs-blue">
                      {card.totalDecks}
                    </div>
                    <div className="text-xs text-cs-ghost">Decks</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-green-600">
                      {card.totalCopies}
                    </div>
                    <div className="text-xs text-cs-ghost">Total Copies</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-purple-600">
                      {card.avgCopiesPerDeck.toFixed(2)}
                    </div>
                    <div className="text-xs text-cs-ghost">Avg/Deck</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {data.cards.length === 0 && (
          <div className="text-center py-8 text-cs-dim">
            No popular cards found for the selected filters.
          </div>
        )}
      </div>
    </div>
  );
};

export default CardPopularity;
