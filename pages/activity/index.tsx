import { GetServerSideProps } from 'next';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import prisma from '../../lib/prisma';

interface ActivityItem {
  type: 'deck_created' | 'comment_created' | 'comment_reply' | 'deck_liked';
  timestamp: string;
  data: any;
}

interface TrendingDeck {
  id: string;
  title: string;
  likes: number;
  views: number;
  pilotRank: number;
  user: {
    id: string;
    name: string;
    image: string | null;
  };
}

interface ActiveBuilder {
  id: string;
  name: string;
  image: string | null;
  _count: {
    decks: number;
  };
}

interface ActivityFeedProps {
  initialData: {
    activities: ActivityItem[];
    trending: TrendingDeck[];
    activeBuilders: ActiveBuilder[];
    statistics: {
      totalPublicDecks: number;
      totalComments: number;
      totalLikes: number;
      totalUsers: number;
    };
    pagination: {
      currentPage: number;
      limit: number;
      hasMore: boolean;
    };
  };
}

export default function ActivityFeedPage({ initialData }: ActivityFeedProps) {
  const { data: session } = useSession();
  const [activities, setActivities] = useState(initialData.activities);
  const [page, setPage] = useState(initialData.pagination.currentPage);
  const [hasMore, setHasMore] = useState(initialData.pagination.hasMore);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'decks' | 'comments' | 'likes'>('all');

  // Load more activities
  const loadMore = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/activity?type=${filter}&page=${page + 1}&limit=20`
      );
      const data = await response.json();
      setActivities([...activities, ...data.activities]);
      setPage(page + 1);
      setHasMore(data.pagination.hasMore);
    } catch (error) {
      console.error('Error loading more activities:', error);
    } finally {
      setLoading(false);
    }
  };

  // Change filter
  const changeFilter = async (newFilter: typeof filter) => {
    setFilter(newFilter);
    setLoading(true);
    try {
      const response = await fetch(`/api/activity?type=${newFilter}&page=1&limit=20`);
      const data = await response.json();
      setActivities(data.activities);
      setPage(1);
      setHasMore(data.pagination.hasMore);
    } catch (error) {
      console.error('Error changing filter:', error);
    } finally {
      setLoading(false);
    }
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
    return `${Math.floor(diffDays / 365)}y ago`;
  };

  // Render activity item
  const renderActivity = (activity: ActivityItem) => {
    const { type, timestamp, data } = activity;

    switch (type) {
      case 'deck_created':
        return (
          <div key={`deck-${data.deck.id}-${timestamp}`} className="flex gap-4 p-4 hover:bg-cs-panel rounded-lg transition-colors">
            <div className="shrink-0 w-12 h-12 bg-cs-surface rounded-full flex items-center justify-center">
              <span className="text-2xl">🎴</span>
            </div>
            {data.deck.coverImage && (
              <div className="shrink-0 w-12 h-12 rounded overflow-hidden bg-cs-raised">
                <img
                  src={data.deck.coverImage}
                  alt={`${data.deck.title} cover`}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Link href={`/users/${data.user.id}`} className="font-semibold text-cs-fg hover:text-cs-blue">
                  {data.user.name}
                </Link>
                <span className="text-cs-ghost">created a new deck</span>
                <span className="text-sm text-cs-dim">
                  {formatRelativeTime(timestamp)}
                </span>
              </div>
              <Link href={`/decks/${data.deck.id}`} className="text-lg font-bold text-cs-blue hover:text-cs-blue-bright block">
                {data.deck.title}
              </Link>
              {data.deck.description && (
                <p className="text-cs-ghost text-sm mt-1 line-clamp-2">
                  {data.deck.description}
                </p>
              )}
              <div className="flex items-center gap-3 mt-2 text-sm text-cs-dim">
                <span>Pilot Rank {data.deck.pilotRank}</span>
                <span>•</span>
                <span>{data.deck.buildPoints} BP</span>
                <span>•</span>
                <span>❤️ {data.deck.likes}</span>
                <span>•</span>
                <span>👁️ {data.deck.views}</span>
                <span>•</span>
                <span>💬 {data.deck.commentCount}</span>
              </div>
            </div>
          </div>
        );

      case 'comment_created':
      case 'comment_reply':
        return (
          <div key={`comment-${data.comment.id}-${timestamp}`} className="flex gap-4 p-4 hover:bg-cs-panel rounded-lg transition-colors">
            <div className="shrink-0 w-12 h-12 bg-cs-surface rounded-full flex items-center justify-center">
              <span className="text-2xl">💬</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Link href={`/users/${data.user.id}`} className="font-semibold text-cs-fg hover:text-cs-blue">
                  {data.user.name}
                </Link>
                <span className="text-cs-ghost">
                  {type === 'comment_reply' ? 'replied to' : 'commented on'}
                </span>
                {type === 'comment_reply' && data.parentComment && (
                  <>
                    <Link href={`/users/${data.parentComment.user.id}`} className="font-semibold text-cs-fg hover:text-cs-blue">
                      {data.parentComment.user.name}
                    </Link>
                    <span className="text-cs-ghost">on</span>
                  </>
                )}
                <Link href={`/decks/${data.deck.id}`} className="font-semibold text-cs-blue hover:text-cs-blue-bright truncate">
                  {data.deck.title}
                </Link>
                <span className="text-sm text-cs-dim ml-auto shrink-0">
                  {formatRelativeTime(timestamp)}
                </span>
              </div>
              <div className="bg-cs-surface rounded p-3 mt-2">
                <p className="text-cs-ghost text-sm line-clamp-3">
                  {data.comment.content}
                </p>
              </div>
            </div>
          </div>
        );

      case 'deck_liked':
        return (
          <div key={`like-${data.deck.id}-${data.user.id}-${timestamp}`} className="flex gap-4 p-4 hover:bg-cs-panel rounded-lg transition-colors">
            <div className="shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">❤️</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Link href={`/users/${data.user.id}`} className="font-semibold text-cs-fg hover:text-cs-blue">
                  {data.user.name}
                </Link>
                <span className="text-cs-ghost">liked</span>
                <Link href={`/decks/${data.deck.id}`} className="font-semibold text-cs-blue hover:text-cs-blue-bright truncate">
                  {data.deck.title}
                </Link>
                <span className="text-cs-ghost">by</span>
                <Link href={`/users/${data.deck.user.id}`} className="font-semibold text-cs-fg hover:text-cs-blue">
                  {data.deck.user.name}
                </Link>
                <span className="text-sm text-cs-dim ml-auto">
                  {formatRelativeTime(timestamp)}
                </span>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-cs-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-cs-fg mb-2">
            Community Activity
          </h1>
          <p className="text-cs-ghost">
            See what the Bots & Aces community is building
          </p>
        </div>

        {/* Statistics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-cs-surface rounded-lg shadow p-4 text-center">
            <div className="text-3xl font-bold text-cs-blue">
              {initialData.statistics.totalPublicDecks.toLocaleString()}
            </div>
            <div className="text-sm text-cs-ghost mt-1">Public Decks</div>
          </div>
          <div className="bg-cs-surface rounded-lg shadow p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {initialData.statistics.totalComments.toLocaleString()}
            </div>
            <div className="text-sm text-cs-ghost mt-1">Comments</div>
          </div>
          <div className="bg-cs-surface rounded-lg shadow p-4 text-center">
            <div className="text-3xl font-bold text-red-600">
              {initialData.statistics.totalLikes.toLocaleString()}
            </div>
            <div className="text-sm text-cs-ghost mt-1">Likes</div>
          </div>
          <div className="bg-cs-surface rounded-lg shadow p-4 text-center">
            <div className="text-3xl font-bold text-green-600">
              {initialData.statistics.totalUsers.toLocaleString()}
            </div>
            <div className="text-sm text-cs-ghost mt-1">Builders</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Activity Feed */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filter Tabs */}
            <div className="bg-cs-surface rounded-lg shadow p-4">
              <div className="flex gap-2">
                <button
                  onClick={() => changeFilter('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'all'
                      ? 'bg-cs-blue text-white'
                      : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
                  }`}
                >
                  All Activity
                </button>
                <button
                  onClick={() => changeFilter('decks')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'decks'
                      ? 'bg-cs-blue text-white'
                      : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
                  }`}
                >
                  🎴 Decks
                </button>
                <button
                  onClick={() => changeFilter('comments')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'comments'
                      ? 'bg-cs-blue text-white'
                      : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
                  }`}
                >
                  💬 Comments
                </button>
                <button
                  onClick={() => changeFilter('likes')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'likes'
                      ? 'bg-cs-blue text-white'
                      : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
                  }`}
                >
                  ❤️ Likes
                </button>
              </div>
            </div>

            {/* Activity List */}
            <div className="bg-cs-surface rounded-lg shadow divide-y divide-cs-border">
              {loading && activities.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-cs-ghost mt-4">Loading activities...</p>
                </div>
              ) : activities.length === 0 ? (
                <div className="p-12 text-center text-cs-dim">
                  <div className="text-5xl mb-4">🔍</div>
                  <p className="text-lg font-medium">No activity yet</p>
                  <p className="text-sm mt-2">Be the first to create something!</p>
                </div>
              ) : (
                <>
                  {activities.map((activity) => renderActivity(activity))}

                  {/* Load More Button */}
                  {hasMore && (
                    <div className="p-4 text-center">
                      <button
                        onClick={loadMore}
                        disabled={loading}
                        className="px-6 py-2 bg-cs-blue text-white rounded-lg hover:bg-cs-blue disabled:bg-cs-muted disabled:cursor-not-allowed transition-colors"
                      >
                        {loading ? 'Loading...' : 'Load More'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Trending Decks */}
            <div className="bg-cs-surface rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-cs-fg mb-4 flex items-center gap-2">
                <span>🔥</span>
                Trending This Week
              </h2>
              <div className="space-y-4">
                {initialData.trending.length === 0 ? (
                  <p className="text-sm text-cs-dim">No trending decks yet</p>
                ) : (
                  initialData.trending.map((deck) => (
                    <div key={deck.id} className="border-l-4 border-orange-500 pl-3">
                      <Link href={`/decks/${deck.id}`} className="font-semibold text-cs-blue hover:text-cs-blue-bright block">
                        {deck.title}
                      </Link>
                      <div className="text-sm text-cs-ghost mt-1">
                        by{' '}
                        <Link href={`/users/${deck.user.id}`} className="hover:text-cs-blue">{deck.user.name}</Link>
                      </div>
                      <div className="flex gap-3 mt-1 text-xs text-cs-dim">
                        <span>❤️ {deck.likes}</span>
                        <span>👁️ {deck.views}</span>
                        <span>Rank {deck.pilotRank}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Active Builders */}
            <div className="bg-cs-surface rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-cs-fg mb-4 flex items-center gap-2">
                <span>👥</span>
                Active Builders
              </h2>
              <div className="space-y-3">
                {initialData.activeBuilders.length === 0 ? (
                  <p className="text-sm text-cs-dim">No active builders yet</p>
                ) : (
                  initialData.activeBuilders.map((builder) => (
                    <Link key={builder.id} href={`/users/${builder.id}`} className="flex items-center gap-3 hover:bg-cs-panel p-2 rounded-lg transition-colors">
                        {builder.image ? (
                          <img
                            src={builder.image}
                            alt={builder.name}
                            className="w-10 h-10 rounded-full"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-cs-raised flex items-center justify-center">
                            <span className="text-lg text-cs-ghost">
                              {builder.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-cs-fg truncate">
                            {builder.name}
                          </div>
                          <div className="text-xs text-cs-dim">
                            {builder._count.decks} deck{builder._count.decks !== 1 ? 's' : ''}
                          </div>
                        </div>
                    </Link>
                  ))
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow p-6 border-2 border-cs-border">
              <h2 className="text-lg font-bold text-cs-fg mb-3">
                Quick Actions
              </h2>
              <div className="space-y-2">
                <Link href="/deck-builder" className="block px-4 py-2 bg-cs-surface rounded-lg hover:bg-cs-panel text-cs-fg font-medium text-center transition-colors">
                  ➕ Create Deck
                </Link>
                <Link href="/search?mode=cards" className="block px-4 py-2 bg-cs-surface rounded-lg hover:bg-cs-panel text-cs-fg font-medium text-center transition-colors">
                  🔍 Browse Cards
                </Link>
                <Link href="/analytics" className="block px-4 py-2 bg-cs-surface rounded-lg hover:bg-cs-panel text-cs-fg font-medium text-center transition-colors">
                  📊 View Analytics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const recentDecks = await prisma.deck.findMany({
      where: { isPublic: true, isHidden: false, user: { id: { not: '' } } },
      select: {
        id: true, title: true, description: true, pilotRank: true, buildPoints: true,
        views: true, likes: true, totalCards: true, coverImage: true, createdAt: true, updatedAt: true,
        user: { select: { id: true, name: true, image: true } },
        _count: { select: { deckComments: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const recentComments = await prisma.deckComment.findMany({
      select: {
        id: true, comment: true, parentCommentId: true, createdAt: true, updatedAt: true,
        user: { select: { id: true, name: true, image: true } },
        deck: { select: { id: true, title: true, user: { select: { id: true, name: true } } } },
        parentComment: { select: { id: true, user: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const recentLikes = await prisma.deckLike.findMany({
      select: {
        id: true, createdAt: true,
        user: { select: { id: true, name: true, image: true } },
        deck: { select: { id: true, title: true, likes: true, user: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    let activities: any[] = [
      ...recentDecks.map((deck) => ({
        type: 'deck_created',
        timestamp: deck.createdAt,
        data: { deck: { id: deck.id, title: deck.title, description: deck.description, pilotRank: deck.pilotRank, buildPoints: deck.buildPoints, views: deck.views, likes: deck.likes, totalCards: deck.totalCards, coverImage: deck.coverImage, commentCount: deck._count.deckComments }, user: deck.user },
      })),
      ...recentComments.map((c) => ({
        type: c.parentCommentId ? 'comment_reply' : 'comment_created',
        timestamp: c.createdAt,
        data: { comment: { id: c.id, content: c.comment, isReply: !!c.parentCommentId }, user: c.user, deck: c.deck, parentComment: c.parentComment },
      })),
      ...recentLikes.map((like) => ({
        type: 'deck_liked',
        timestamp: like.createdAt,
        data: { user: like.user, deck: like.deck },
      })),
    ];

    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    activities = activities.slice(0, 20);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [trendingDecks, activeBuilders, totalPublicDecks, totalComments, totalLikes, totalUsers] = await Promise.all([
      prisma.deck.findMany({
        where: { isPublic: true, isHidden: false, updatedAt: { gte: sevenDaysAgo }, user: { id: { not: '' } } },
        select: { id: true, title: true, likes: true, views: true, pilotRank: true, user: { select: { id: true, name: true, image: true } } },
        orderBy: { likes: 'desc' },
        take: 5,
      }),
      prisma.user.findMany({
        where: { decks: { some: { createdAt: { gte: thirtyDaysAgo }, isPublic: true, isHidden: false } } },
        select: { id: true, name: true, image: true, _count: { select: { decks: true } } },
        take: 5,
      }),
      prisma.deck.count({ where: { isPublic: true, isHidden: false } }),
      prisma.deckComment.count(),
      prisma.deckLike.count(),
      prisma.user.count(),
    ]);

    activeBuilders.sort((a, b) => b._count.decks - a._count.decks);

    return {
      props: {
        initialData: {
          activities,
          trending: trendingDecks,
          activeBuilders,
          statistics: { totalPublicDecks, totalComments, totalLikes, totalUsers },
          pagination: { currentPage: 1, limit: 20, hasMore: activities.length === 20 },
        },
      },
    };
  } catch (error) {
    console.error('Error fetching activity feed:', error);
    return {
      props: {
        initialData: {
          activities: [],
          trending: [],
          activeBuilders: [],
          statistics: { totalPublicDecks: 0, totalComments: 0, totalLikes: 0, totalUsers: 0 },
          pagination: { currentPage: 1, limit: 20, hasMore: false },
        },
      },
    };
  }
};
