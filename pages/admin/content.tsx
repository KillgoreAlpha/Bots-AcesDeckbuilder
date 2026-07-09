import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import ContentTable from '../../components/admin/ContentTable';
import { parseErrorMessage } from '../../lib/adminApi';

interface AdminDeck {
  id: string;
  title: string;
  user: { name: string };
  isPublic: boolean;
  createdAt: string;
}

interface AdminComment {
  id: number;
  comment: string;
  user: { name: string };
  deckId: string;
  deckTitle: string;
  createdAt: string;
}

interface Props {
  decks: AdminDeck[];
  comments: AdminComment[];
}

export default function AdminContentPage({ decks, comments }: Props) {
  const router = useRouter();

  async function handleDeleteDeck(id: string, reason: string) {
    const res = await fetch(`/api/admin/decks/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res));
    router.replace(router.asPath);
  }

  async function handleDeleteComment(id: number, reason: string) {
    const res = await fetch(`/api/admin/comments/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res));
    router.replace(router.asPath);
  }

  return (
    <div className="min-h-screen bg-cs-deep text-cs-fg">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="text-cs-dim hover:text-cs-ghost text-sm">← Dashboard</Link>
          <h1 className="text-2xl font-bold">Content Moderation</h1>
        </div>
        <ContentTable
          decks={decks}
          comments={comments}
          onDeleteDeck={handleDeleteDeck}
          onDeleteComment={handleDeleteComment}
        />
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const { default: prisma } = await import('../../lib/prisma');

  const [decks, commentsRaw] = await Promise.all([
    prisma.deck.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      select: {
        id: true, title: true, isPublic: true, createdAt: true,
        user: { select: { name: true } },
      },
    }),
    prisma.deckComment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      select: {
        id: true, comment: true, deckId: true, createdAt: true,
        user: { select: { name: true } },
        deck: { select: { title: true } },
      },
    }),
  ]);

  return {
    props: {
      decks: decks.map(d => ({ ...d, createdAt: d.createdAt.toISOString() })),
      comments: commentsRaw.map(c => ({
        id: c.id,
        comment: c.comment,
        user: c.user,
        deckId: c.deckId,
        deckTitle: c.deck.title,
        createdAt: c.createdAt.toISOString(),
      })),
    },
  };
};
