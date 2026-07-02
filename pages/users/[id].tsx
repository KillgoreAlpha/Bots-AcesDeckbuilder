import { GetServerSideProps } from 'next';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import UserActions from '../../components/admin/UserActions';
import prisma from '../../lib/prisma';

interface UserProfile {
  user: {
    id: string;
    name: string;
    image: string | null;
    joinedAt: string;
    isBanned: boolean;
    isAdmin: boolean;
  };
  statistics: {
    totalDecks: number;
    publicDecks: number;
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    likesGiven: number;
    commentsPosted: number;
    avgLikesPerDeck: number;
    avgViewsPerDeck: number;
  };
  mostLikedDeck: {
    id: string;
    title: string;
    likes: number;
    views: number;
  } | null;
  recentDecks: Array<{
    id: string;
    title: string;
    description: string | null;
    pilotRank: number;
    buildPoints: number;
    views: number;
    likes: number;
    totalCards: number;
    coverImage: string | null;
    createdAt: string;
    updatedAt: string;
    _count: {
      deckComments: number;
    };
  }>;
}

interface UserProfilePageProps {
  profile: UserProfile;
}

type SortKey = 'recent' | 'popular' | 'views';

const SORT_LABELS: Record<SortKey, string> = {
  recent: 'Recent',
  popular: 'Most Liked',
  views: 'Most Viewed',
};

export default function UserProfilePage({ profile }: UserProfilePageProps) {
  const { data: session } = useSession();
  const [sortBy, setSortBy] = useState<SortKey>('recent');

  const isOwnProfile = session?.user?.id === profile.user.id;
  const isAdmin = (session?.user as any)?.isAdmin;

  const sortedDecks = [...profile.recentDecks].sort((a, b) => {
    if (sortBy === 'recent') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'popular') return b.likes - a.likes;
    return b.views - a.views;
  });

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

  const formatRelativeTime = (dateString: string) => {
    const diffDays = Math.floor((Date.now() - new Date(dateString).getTime()) / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
    return `${Math.floor(diffDays / 365)}y ago`;
  };

  return (
    <>
      {/* Hero */}
      <section className="min-h-96 py-10 flex items-center justify-center">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            {profile.user.image ? (
              <img
                src={profile.user.image}
                alt={profile.user.name}
                className="w-24 h-24 rounded-full border-4 border-primary object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full border-4 border-primary bg-cs-raised flex items-center justify-center">
                <span className="text-4xl text-cs-ghost">
                  {profile.user.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <h1 className="w-full mx-auto text-5xl sm:text-7xl font-bold">
            {isOwnProfile ? 'Your' : profile.user.name + "'s"}&nbsp;
            <span className="text-primary">deck collection</span>.
          </h1>
          <p className="sm:w-1/2 w-full pt-4 pb-6 mx-auto text-cs-ghost">
            {isOwnProfile
              ? `Your publicly shared Bots and Aces decks. Member since ${formatDate(profile.user.joinedAt)}.`
              : `Browse ${profile.user.name}'s publicly shared Bots and Aces decks. Member since ${formatDate(profile.user.joinedAt)}.`}
          </p>
          <div className="flex gap-8 justify-center">
            <div>
              <div className="text-3xl font-bold">{profile.statistics.publicDecks}</div>
              <div className="text-sm text-cs-ghost">Public Decks</div>
            </div>
            <div>
              <div className="text-3xl font-bold">{profile.statistics.totalLikes}</div>
              <div className="text-sm text-cs-ghost">Likes Received</div>
            </div>
            <div>
              <div className="text-3xl font-bold">{profile.statistics.totalViews}</div>
              <div className="text-sm text-cs-ghost">Total Views</div>
            </div>
          </div>
        </div>
      </section>

      {/* Admin Actions */}
      {isAdmin && profile.user.id !== (session?.user as any)?.id && (
        <div className="bg-cs-surface border border-cs-border rounded-xl p-6 space-y-3 mb-8">
          <h2 className="font-semibold text-cs-fg text-sm">Admin Actions</h2>
          <UserActions
            userId={profile.user.id}
            isBanned={profile.user.isBanned}
            isAdmin={profile.user.isAdmin}
            isCurrentAdmin={false}
            onSuccess={() => window.location.reload()}
          />
        </div>
      )}

      {/* Most Popular Deck */}
      {profile.mostLikedDeck && (
        <section className="mb-8">
          <div className="bg-cs-surface text-white rounded-xl p-6 text-center">
            <p className="text-xs text-cs-dim uppercase tracking-widest mb-2">Most Popular Deck</p>
            <Link href={`/decks/${profile.mostLikedDeck.id}`} className="text-2xl font-bold text-primary hover:opacity-80">
              {profile.mostLikedDeck.title}
            </Link>
            <div className="flex gap-4 justify-center mt-2 text-sm text-cs-dim">
              <span>{profile.mostLikedDeck.likes} likes</span>
              <span>·</span>
              <span>{profile.mostLikedDeck.views} views</span>
            </div>
          </div>
        </section>
      )}

      {/* Decks */}
      <section>
        <div className="flex justify-between items-center flex-col sm:flex-row w-full mb-4">
          <span className="text-cs-ghost font-bold text-lg ml-2">
            {isOwnProfile ? 'Your Public Decks' : 'Public Decks'}
          </span>
          <div className="flex gap-2 mt-2 sm:mt-0">
            {(Object.keys(SORT_LABELS) as SortKey[]).map((s) => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                  sortBy === s
                    ? 'bg-primary text-white'
                    : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
                }`}
              >
                {SORT_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {sortedDecks.length === 0 ? (
          <div className="py-16 text-center text-cs-dim">
            <p className="text-lg font-medium">No public decks yet</p>
            {isOwnProfile && (
              <p className="text-sm mt-2">
                <Link href="/deck-builder" className="text-primary hover:opacity-80">Create a deck</Link>
                {' '}and make it public to display it here
              </p>
            )}
          </div>
        ) : (
          <div className="pb-8 grid grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 gap-4">
            {sortedDecks.map((deck) => (
              <article key={deck.id} className="max-w-sm my-4 mx-auto">
                <div className="bg-cs-surface p-2 rounded-xl">
                  <div className="text-white rounded-xl">
                    <div className="relative rounded-tl-xl rounded-tr-xl overflow-hidden">
                      <span className="absolute top-0 right-0 bg-cs-surface text-white px-3 py-2 rounded-bl-xl z-10 flex flex-col items-end text-xs">
                        <span className="font-bold text-sm">{deck.buildPoints}/750 BP</span>
                        <span>Pilot Lv. {deck.pilotRank}</span>
                      </span>
                      <div className="relative h-64 w-full bg-cs-raised">
                        {deck.coverImage ? (
                          <img
                            src={deck.coverImage}
                            alt={`${deck.title} cover art`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-cs-dim text-5xl">
                            🃏
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="pb-4">
                        <h3 className="font-bold text-xl mb-1">{deck.title}</h3>
                        {deck.description && (
                          <p className="text-xs text-cs-ghost mb-3 line-clamp-2">
                            {deck.description}
                          </p>
                        )}
                        <div className="flex justify-between text-xs text-cs-dim mb-1">
                          <span>{deck.totalCards} cards</span>
                          <span>{formatRelativeTime(deck.createdAt)}</span>
                        </div>
                        <div className="flex gap-3 text-xs text-cs-dim">
                          <span>{deck.likes} likes</span>
                          <span>{deck.views} views</span>
                          <span>{deck._count.deckComments} comments</span>
                        </div>
                      </div>
                      <Link href={`/decks/${deck.id}`} className="bg-primary block text-center font-semibold text-white py-2 px-4 rounded hover:opacity-80">
                        View Deck
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="mt-2 mb-8 text-center">
        <Link href="/activity" className="text-primary hover:opacity-80 font-medium">
          ← Back to Activity Feed
        </Link>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.query;

  if (typeof id !== 'string') {
    return { notFound: true };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        image: true,
        createdAt: true,
        isBanned: true,
        isAdmin: true,
        decks: {
          where: { isPublic: true, isHidden: false },
          select: {
            id: true,
            title: true,
            description: true,
            pilotRank: true,
            buildPoints: true,
            views: true,
            likes: true,
            totalCards: true,
            coverImage: true,
            createdAt: true,
            updatedAt: true,
            _count: { select: { deckComments: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        _count: { select: { decks: true, deckLikes: true, deckComments: true } },
      },
    });

    if (!user) return { notFound: true };

    const totalViews = user.decks.reduce((sum, d) => sum + d.views, 0);
    const totalLikes = user.decks.reduce((sum, d) => sum + d.likes, 0);
    const totalComments = user.decks.reduce((sum, d) => sum + d._count.deckComments, 0);
    const mostLikedDeck = user.decks.length > 0
      ? user.decks.reduce((max, d) => (d.likes > max.likes ? d : max))
      : null;
    const avgLikesPerDeck = user.decks.length > 0 ? totalLikes / user.decks.length : 0;
    const avgViewsPerDeck = user.decks.length > 0 ? totalViews / user.decks.length : 0;

    const profile = {
      user: {
        id: user.id,
        name: user.name,
        image: user.image,
        joinedAt: user.createdAt,
        isBanned: user.isBanned,
        isAdmin: user.isAdmin,
      },
      statistics: {
        totalDecks: user._count.decks,
        publicDecks: user.decks.length,
        totalViews,
        totalLikes,
        totalComments,
        likesGiven: user._count.deckLikes,
        commentsPosted: user._count.deckComments,
        avgLikesPerDeck: parseFloat(avgLikesPerDeck.toFixed(1)),
        avgViewsPerDeck: parseFloat(avgViewsPerDeck.toFixed(1)),
      },
      mostLikedDeck: mostLikedDeck
        ? { id: mostLikedDeck.id, title: mostLikedDeck.title, likes: mostLikedDeck.likes, views: mostLikedDeck.views }
        : null,
      recentDecks: user.decks.slice(0, 10),
    };

    return { props: { profile } };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return { notFound: true };
  }
};
