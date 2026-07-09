import React, { memo, useEffect, useState } from 'react';
import { GetServerSideProps } from 'next';
import { getToken } from 'next-auth/jwt';
import Head from 'next/head';
import Link from 'next/link';
import CardPopularity from '../../components/CardPopularity';

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatCardType(type: string): string {
  return type.split('_').map(word =>
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

interface TrendingDeck {
  id: string;
  title: string;
  description: string | null;
  pilotRank: number;
  buildPoints: number;
  views: number;
  likes: number;
  comments: number;
  totalCards: number;
  owner: {
    id: string;
    name: string | null;
    image: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

interface MostLikedDeck {
  id: string;
  title: string;
  pilotRank: number;
  likes: number;
  views: number;
  user: {
    name: string | null;
  };
}

interface RecentDeck {
  id: string;
  title: string;
  pilotRank: number;
  buildPoints: number;
  createdAt: string;
  user: {
    name: string | null;
  };
}

interface TopBuilder {
  id: string;
  name: string | null;
  image: string | null;
  totalDecks: number;
  totalLikes: number;
  totalViews: number;
}

interface TrendingCard {
  cardNumber: string;
  cardType: string;
  recentAdditions: number;
}

interface TrendsData {
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
  trendingDecks: TrendingDeck[];
  mostLikedDecks: MostLikedDeck[];
  recentDecks: RecentDeck[];
  topBuilders: TopBuilder[];
  trendingCards: TrendingCard[];
  globalStats: {
    totalDecks: number;
    totalPublicDecks: number;
    totalUsers: number;
  };
  recentActivity: {
    decksCreated: number;
    totalViews: number;
    totalLikes: number;
    activeBuilders: number;
  };
}

interface AnalyticsPageProps {
  user: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
}

type TabValue = 'trending' | 'popular';

// Config-driven so adding a tab is one entry instead of a copy-pasted button.
const TABS: { value: TabValue; label: string }[] = [
  { value: 'trending', label: 'Trending' },
  { value: 'popular', label: 'Popular Cards' },
];

const TIME_PERIODS = [
  { value: 1, label: 'Last 24 hours' },
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
];

interface GlobalStatCard {
  label: string;
  value: (t: TrendsData) => React.ReactNode;
  caption: (t: TrendsData) => React.ReactNode;
  colorClass: string;
}

const GLOBAL_STAT_CARDS: GlobalStatCard[] = [
  {
    label: 'Total Decks',
    value: t => t.globalStats.totalDecks,
    caption: t => `${t.globalStats.totalPublicDecks} public`,
    colorClass: 'text-cs-blue',
  },
  {
    label: 'Total Users',
    value: t => t.globalStats.totalUsers,
    caption: t => `${t.recentActivity.activeBuilders} active`,
    colorClass: 'text-green-600',
  },
  {
    label: 'Recent Activity',
    value: t => t.recentActivity.totalViews,
    caption: t => `${t.recentActivity.totalLikes} likes`,
    colorClass: 'text-purple-600',
  },
];

const GlobalStatCardView = memo(function GlobalStatCardView({ config, trends }: { config: GlobalStatCard; trends: TrendsData }) {
  return (
    <div className="bg-cs-surface rounded-lg shadow p-6">
      <h3 className="text-sm font-medium text-cs-dim mb-2">{config.label}</h3>
      <p className={`text-3xl font-bold ${config.colorClass}`}>{config.value(trends)}</p>
      <p className="text-sm text-cs-ghost mt-1">{config.caption(trends)}</p>
    </div>
  );
});

const TrendingDeckRow = memo(function TrendingDeckRow({ deck }: { deck: TrendingDeck }) {
  return (
    <Link href={`/decks/${deck.id}`} className="block p-4 rounded-lg border border-cs-border hover:border-cs-blue hover:bg-cs-panel transition-colors">
      <h3 className="font-semibold text-cs-fg mb-1">{deck.title}</h3>
      <p className="text-sm text-cs-ghost mb-2">by {deck.owner.name || 'Anonymous'}</p>
      <div className="flex items-center gap-4 text-sm text-cs-dim">
        <span>Rank {deck.pilotRank}</span>
        <span>•</span>
        <span>{deck.views} views</span>
        <span>•</span>
        <span>{deck.likes} likes</span>
      </div>
    </Link>
  );
});

const TopBuilderRow = memo(function TopBuilderRow({ builder, rank }: { builder: TopBuilder; rank: number }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg border border-cs-border">
      <div className="shrink-0 w-8 h-8 rounded-full bg-cs-surface flex items-center justify-center font-bold text-cs-blue">
        #{rank}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-cs-fg truncate">{builder.name || 'Anonymous'}</p>
        <p className="text-sm text-cs-ghost">{builder.totalDecks} decks • {builder.totalLikes} likes</p>
      </div>
    </div>
  );
});

const TrendingCardRow = memo(function TrendingCardRow({ card }: { card: TrendingCard }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-cs-border">
      <div>
        <p className="font-medium text-cs-fg">{card.cardNumber}</p>
        <p className="text-sm text-cs-ghost capitalize">{formatCardType(card.cardType)}</p>
      </div>
      <div className="text-right">
        <p className="text-lg font-bold text-green-600">+{card.recentAdditions}</p>
        <p className="text-xs text-cs-dim">recent adds</p>
      </div>
    </div>
  );
});

const RecentDeckRow = memo(function RecentDeckRow({ deck }: { deck: RecentDeck }) {
  return (
    <Link href={`/decks/${deck.id}`} className="block p-3 rounded-lg border border-cs-border hover:border-cs-blue hover:bg-cs-panel transition-colors">
      <p className="font-medium text-cs-fg mb-1">{deck.title}</p>
      <div className="flex items-center justify-between text-sm">
        <span className="text-cs-ghost">by {deck.user.name || 'Anonymous'}</span>
        <span className="text-cs-dim">{formatDate(deck.createdAt)}</span>
      </div>
    </Link>
  );
});

const MostLikedDeckRow = memo(function MostLikedDeckRow({ deck }: { deck: MostLikedDeck }) {
  return (
    <Link href={`/decks/${deck.id}`} className="block p-4 rounded-lg border border-cs-border hover:border-pink-500 hover:bg-pink-50 transition-colors">
      <h3 className="font-semibold text-cs-fg mb-2">{deck.title}</h3>
      <p className="text-sm text-cs-ghost mb-2">by {deck.user.name || 'Anonymous'}</p>
      <div className="flex items-center justify-between text-sm">
        <span className="text-pink-600 font-semibold">❤️ {deck.likes}</span>
        <span className="text-cs-dim">{deck.views} views</span>
      </div>
    </Link>
  );
});

export default function AnalyticsPage({ user }: AnalyticsPageProps) {
  const [trends, setTrends] = useState<TrendsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timePeriod, setTimePeriod] = useState(7);
  const [activeTab, setActiveTab] = useState<'trending' | 'popular'>('trending');

  useEffect(() => {
    // Guards against a slower earlier request resolving after a later one
    // (e.g. the user flips between time periods quickly) and overwriting
    // fresh state with stale data.
    let cancelled = false;

    const fetchTrends = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/analytics/trends?days=${timePeriod}`);

        if (!response.ok) {
          throw new Error('Failed to fetch trends data');
        }

        const data = await response.json();
        if (cancelled) return;
        setTrends(data);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchTrends();

    return () => {
      cancelled = true;
    };
  }, [timePeriod]);

  return (
    <>
      <Head>
        <title>Analytics Dashboard | Bots and Aces Deckbuilder</title>
        <meta name="description" content="View trending decks, popular cards, and community statistics" />
      </Head>

      <div className="min-h-screen bg-cs-panel py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-cs-fg">Analytics Dashboard</h1>
            <p className="mt-2 text-cs-ghost">
              Explore trending decks, popular cards, and community statistics
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="mb-6 border-b border-cs-border">
            <nav className="-mb-px flex space-x-8">
              {TABS.map(tab => (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.value
                      ? 'border-cs-blue text-cs-blue'
                      : 'border-transparent text-cs-dim hover:text-cs-ghost hover:border-cs-border'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Trending Tab */}
          {activeTab === 'trending' && (
            <>
              {/* Time Period Filter */}
              <div className="mb-6 flex justify-end">
                <select
                  value={timePeriod}
                  onChange={(e) => setTimePeriod(Number(e.target.value))}
                  className="px-4 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  {TIME_PERIODS.map(period => (
                    <option key={period.value} value={period.value}>{period.label}</option>
                  ))}
                </select>
              </div>

              {loading && (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cs-blue mx-auto"></div>
                  <p className="mt-4 text-cs-ghost">Loading analytics...</p>
                </div>
              )}

              {error && (
                <div className="bg-red-950/40 border border-red-800 rounded-lg p-4">
                  <p className="text-red-400">Error loading analytics: {error}</p>
                </div>
              )}

              {!loading && !error && trends && (
                <div className="space-y-8">
                  {/* Global Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {GLOBAL_STAT_CARDS.map(card => (
                      <GlobalStatCardView key={card.label} config={card} trends={trends} />
                    ))}
                  </div>

                  {/* Main Content Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Trending Decks */}
                    <div className="bg-cs-surface rounded-lg shadow p-6">
                      <h2 className="text-xl font-bold text-cs-fg mb-4">
                        🔥 Trending Decks
                      </h2>
                      <div className="space-y-4">
                        {trends.trendingDecks.slice(0, 5).map((deck) => (
                          <TrendingDeckRow key={deck.id} deck={deck} />
                        ))}
                      </div>
                    </div>

                    {/* Top Builders */}
                    <div className="bg-cs-surface rounded-lg shadow p-6">
                      <h2 className="text-xl font-bold text-cs-fg mb-4">
                        🏆 Top Builders
                      </h2>
                      <div className="space-y-3">
                        {trends.topBuilders.slice(0, 5).map((builder, index) => (
                          <TopBuilderRow key={builder.id} builder={builder} rank={index + 1} />
                        ))}
                      </div>
                    </div>

                    {/* Trending Cards */}
                    <div className="bg-cs-surface rounded-lg shadow p-6">
                      <h2 className="text-xl font-bold text-cs-fg mb-4">
                        📈 Trending Cards
                      </h2>
                      <div className="space-y-3">
                        {trends.trendingCards.slice(0, 8).map((card) => (
                          <TrendingCardRow key={card.cardNumber} card={card} />
                        ))}
                      </div>
                    </div>

                    {/* Recent Decks */}
                    <div className="bg-cs-surface rounded-lg shadow p-6">
                      <h2 className="text-xl font-bold text-cs-fg mb-4">
                        🆕 Recent Decks
                      </h2>
                      <div className="space-y-3">
                        {trends.recentDecks.slice(0, 8).map((deck) => (
                          <RecentDeckRow key={deck.id} deck={deck} />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Most Liked Decks */}
                  <div className="bg-cs-surface rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold text-cs-fg mb-4">
                      ❤️ Most Liked Decks
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {trends.mostLikedDecks.slice(0, 6).map((deck) => (
                        <MostLikedDeckRow key={deck.id} deck={deck} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Popular Cards Tab */}
          {activeTab === 'popular' && (
            <CardPopularity limit={20} />
          )}
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const token = await getToken({ req: context.req, cookieName: 'next-auth.session-token' });

  return {
    props: {
      user: token ? { id: token.id, name: token.name, email: token.email, image: token.image ?? null } : null,
    },
  };
};
