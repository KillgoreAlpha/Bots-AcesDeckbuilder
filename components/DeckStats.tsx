import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface DeckStatsProps {
  deckId: string;
}

interface CardTypeStats {
  cardType: string;
  count: number;
  percentage: number;
}

interface PopularCard {
  cardNumber: string;
  cardType: string;
  count: number;
}

interface SimilarDeck {
  id: string;
  title: string;
  pilotRank: number;
  similarity: number;
  owner: {
    name: string | null;
  };
}

interface DeckAnalytics {
  overview: {
    views: number;
    likes: number;
    comments: number;
  };
  performance: {
    wins: number;
    losses: number;
    draws: number;
    winRate: number;
    lastPlayed: string | null;
  } | null;
  cardDistribution: CardTypeStats[];
  popularCards: PopularCard[];
  similarDecks: SimilarDeck[];
}

const DeckStats: React.FC<DeckStatsProps> = ({ deckId }) => {
  const [analytics, setAnalytics] = useState<DeckAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deckId) return;

    let cancelled = false;

    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/analytics/deck/${deckId}`);

        if (!response.ok) {
          throw new Error('Failed to fetch deck analytics');
        }

        const data = await response.json();
        if (cancelled) return;
        setAnalytics(data);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAnalytics();
    return () => { cancelled = true; };
  }, [deckId]);

  if (loading) {
    return (
      <div className="bg-cs-surface rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-cs-raised rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-cs-raised rounded"></div>
            <div className="h-3 bg-cs-raised rounded"></div>
            <div className="h-3 bg-cs-raised rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-red-800 rounded-lg p-4">
        <p className="text-red-400">Error loading analytics: {error}</p>
      </div>
    );
  }

  if (!analytics) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="bg-cs-surface rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-cs-fg mb-4">Overview</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-cs-blue">
              {analytics.overview.views}
            </div>
            <div className="text-sm text-cs-ghost">Views</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-pink-600">
              {analytics.overview.likes}
            </div>
            <div className="text-sm text-cs-ghost">Likes</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {analytics.overview.comments}
            </div>
            <div className="text-sm text-cs-ghost">Comments</div>
          </div>
        </div>
      </div>

      {/* Performance Stats */}
      {analytics.performance && (
        <div className="bg-cs-surface rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-cs-fg mb-4">Performance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-cs-ghost">Win Rate</span>
              <span className="text-2xl font-bold text-green-600">
                {analytics.performance.winRate.toFixed(1)}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center text-sm">
              <div>
                <div className="font-semibold text-green-600">
                  {analytics.performance.wins}
                </div>
                <div className="text-cs-ghost">Wins</div>
              </div>
              <div>
                <div className="font-semibold text-red-600">
                  {analytics.performance.losses}
                </div>
                <div className="text-cs-ghost">Losses</div>
              </div>
              <div>
                <div className="font-semibold text-cs-ghost">
                  {analytics.performance.draws}
                </div>
                <div className="text-cs-ghost">Draws</div>
              </div>
            </div>
            {analytics.performance.lastPlayed && (
              <div className="text-sm text-cs-ghost pt-2 border-t">
                Last played: {new Date(analytics.performance.lastPlayed).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Card Distribution */}
      <div className="bg-cs-surface rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-cs-fg mb-4">Card Distribution</h3>
        <div className="space-y-3">
          {analytics.cardDistribution.map((dist) => (
            <div key={dist.cardType}>
              <div className="flex justify-between text-sm mb-1">
                <span className="capitalize text-cs-ghost">{dist.cardType}</span>
                <span className="text-cs-ghost">
                  {dist.count} ({dist.percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-cs-raised rounded-full h-2">
                <div
                  className="bg-cs-blue h-2 rounded-full transition-all duration-300"
                  style={{ width: `${dist.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Cards */}
      {analytics.popularCards.length > 0 && (
        <div className="bg-cs-surface rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-cs-fg mb-4">Most Used Cards</h3>
          <div className="space-y-2">
            {analytics.popularCards.map((card) => (
              <div
                key={card.cardNumber}
                className="flex items-center justify-between py-2 border-b border-cs-border last:border-0"
              >
                <div>
                  <div className="font-medium text-cs-fg">{card.cardNumber}</div>
                  <div className="text-xs text-cs-dim capitalize">{card.cardType}</div>
                </div>
                <div className="text-sm font-semibold text-cs-blue">
                  {card.count}x
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Similar Decks */}
      {analytics.similarDecks.length > 0 && (
        <div className="bg-cs-surface rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-cs-fg mb-4">Similar Decks</h3>
          <div className="space-y-3">
            {analytics.similarDecks.map((deck) => (
              <Link key={deck.id} href={`/decks/${deck.id}`} className="block p-3 rounded-lg border border-cs-border hover:border-cs-blue hover:bg-cs-panel transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-medium text-cs-fg">{deck.title}</div>
                      <div className="text-sm text-cs-ghost">
                        by {deck.owner.name || 'Anonymous'}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-sm font-semibold text-cs-blue">
                        {deck.similarity.toFixed(0)}% similar
                      </div>
                      <div className="text-xs text-cs-dim">
                        Rank {deck.pilotRank}
                      </div>
                    </div>
                  </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeckStats;
