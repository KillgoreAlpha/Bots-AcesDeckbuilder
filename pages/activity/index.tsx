import { GetServerSideProps } from 'next';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { memo, useCallback, useState } from 'react';
import prisma from '../../lib/prisma';
import { formatRelativeTime } from '../../lib/dateUtils';
import { StatBlock, StatBlockProps } from '../../components/ui/StatBlock';

type ActivityType = 'deck_created' | 'comment_created' | 'comment_reply' | 'deck_liked';

interface ActivityItem {
  type: ActivityType;
  timestamp: string;
  data: any;
}

type FilterType = 'all' | 'decks' | 'comments' | 'likes';

// Config-driven so adding a new filter tab is one entry instead of a
// copy-pasted button block.
const FILTER_TABS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All Activity' },
  { value: 'decks', label: '🎴 Decks' },
  { value: 'comments', label: '💬 Comments' },
  { value: 'likes', label: '❤️ Likes' },
];

// One memoized component per activity type, dispatched via ACTIVITY_RENDERERS
// below — adding a new activity type is one component + one registry entry,
// and React.memo keeps unrelated feed re-renders (loading state, filter
// changes elsewhere) from re-rendering every row.

const DeckCreatedActivity = memo(function DeckCreatedActivity({ activity }: { activity: ActivityItem }) {
  const { timestamp, data } = activity;
  return (
    <div className="flex gap-4 p-4 hover:bg-cs-panel rounded-lg transition-colors">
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
            {formatRelativeTime(timestamp, { fineGrained: true })}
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
});

const CommentActivity = memo(function CommentActivity({ activity }: { activity: ActivityItem }) {
  const { type, timestamp, data } = activity;
  return (
    <div className="flex gap-4 p-4 hover:bg-cs-panel rounded-lg transition-colors">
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
            {formatRelativeTime(timestamp, { fineGrained: true })}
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
});

const LikedActivity = memo(function LikedActivity({ activity }: { activity: ActivityItem }) {
  const { timestamp, data } = activity;
  return (
    <div className="flex gap-4 p-4 hover:bg-cs-panel rounded-lg transition-colors">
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
            {formatRelativeTime(timestamp, { fineGrained: true })}
          </span>
        </div>
      </div>
    </div>
  );
});

const ACTIVITY_RENDERERS: Record<ActivityType, React.ComponentType<{ activity: ActivityItem }>> = {
  deck_created: DeckCreatedActivity,
  comment_created: CommentActivity,
  comment_reply: CommentActivity,
  deck_liked: LikedActivity,
};

function activityKey(activity: ActivityItem): string {
  const { type, timestamp, data } = activity;
  switch (type) {
    case 'deck_created': return `deck-${data.deck.id}-${timestamp}`;
    case 'comment_created':
    case 'comment_reply': return `comment-${data.comment.id}-${timestamp}`;
    case 'deck_liked': return `like-${data.deck.id}-${data.user.id}-${timestamp}`;
  }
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
  const [filter, setFilter] = useState<FilterType>('all');

  // Load more activities
  const loadMore = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/activity?type=${filter}&page=${page + 1}&limit=20`
      );
      const data = await response.json();
      setActivities(prev => [...prev, ...data.activities]);
      setPage(prev => prev + 1);
      setHasMore(data.pagination.hasMore);
    } catch (error) {
      console.error('Error loading more activities:', error);
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  // Change filter
  const changeFilter = useCallback(async (newFilter: FilterType) => {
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
  }, []);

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
          {([
            { value: initialData.statistics.totalPublicDecks.toLocaleString(), label: 'Public Decks', colorClass: 'text-cs-blue' },
            { value: initialData.statistics.totalComments.toLocaleString(), label: 'Comments', colorClass: 'text-purple-600' },
            { value: initialData.statistics.totalLikes.toLocaleString(), label: 'Likes', colorClass: 'text-red-600' },
            { value: initialData.statistics.totalUsers.toLocaleString(), label: 'Builders', colorClass: 'text-green-600' },
          ] as StatBlockProps[]).map((stat) => (
            <div key={stat.label} className="bg-cs-surface rounded-lg shadow p-4">
              <StatBlock {...stat} size="xl" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Activity Feed */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filter Tabs */}
            <div className="bg-cs-surface rounded-lg shadow p-4">
              <div className="flex gap-2">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => changeFilter(tab.value)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filter === tab.value
                        ? 'bg-cs-blue text-white'
                        : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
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
                  {activities.map((activity) => {
                    const ActivityComponent = ACTIVITY_RENDERERS[activity.type];
                    return <ActivityComponent key={activityKey(activity)} activity={activity} />;
                  })}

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
      take: 20, // match the /api/activity page-1 default limit
    });

    const recentComments = await prisma.deckComment.findMany({
      select: {
        id: true, comment: true, parentCommentId: true, createdAt: true, updatedAt: true,
        user: { select: { id: true, name: true, image: true } },
        deck: { select: { id: true, title: true, user: { select: { id: true, name: true } } } },
        parentComment: { select: { id: true, user: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20, // match the /api/activity page-1 default limit
    });

    const recentLikes = await prisma.deckLike.findMany({
      select: {
        id: true, createdAt: true,
        user: { select: { id: true, name: true, image: true } },
        deck: { select: { id: true, title: true, likes: true, user: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20, // match the /api/activity page-1 default limit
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
