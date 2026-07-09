import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import UserActions from '../../../components/admin/UserActions';
import { getToken } from 'next-auth/jwt';

interface UserDetail {
  id: string;
  name: string;
  email: string | null;
  isAdmin: boolean;
  isBanned: boolean;
  image: string | null;
  createdAt: string;
}

interface DeckRow {
  id: string;
  title: string;
  isPublic: boolean;
  isHidden: boolean;
  createdAt: string;
}

interface CommentRow {
  id: number;
  comment: string;
  deckId: string;
  createdAt: string;
}

interface Props {
  user: UserDetail;
  decks: DeckRow[];
  comments: CommentRow[];
  totalDecks: number;
  totalComments: number;
  currentAdminId: string;
}

export default function AdminUserDetailPage({ user, decks, comments, totalDecks, totalComments, currentAdminId }: Props) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-cs-deep text-cs-fg">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/admin/users" className="text-cs-dim hover:text-cs-ghost text-sm">← Users</Link>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          {user.isAdmin && <span className="text-xs font-bold text-cs-gold-warm bg-cs-raised px-2 py-0.5 rounded border border-cs-border">Admin</span>}
          {user.isBanned && <span className="text-xs font-bold text-cs-danger bg-cs-danger/20 px-2 py-0.5 rounded border border-cs-danger/40">Banned</span>}
        </div>

        <div className="bg-cs-surface border border-cs-border rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-cs-dim">Email:</span> <span className="text-cs-fg">{user.email ?? '—'}</span></div>
            <div><span className="text-cs-dim">Joined:</span> <span className="text-cs-fg">{new Date(user.createdAt).toLocaleDateString()}</span></div>
          </div>
          <div className="pt-2 border-t border-cs-border">
            <p className="text-cs-ghost text-sm mb-3 font-medium">Actions</p>
            <UserActions
              userId={user.id}
              isBanned={user.isBanned}
              isAdmin={user.isAdmin}
              isCurrentAdmin={user.id === currentAdminId}
              onSuccess={() => router.replace(router.asPath)}
            />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-semibold text-cs-fg">
            Decks ({totalDecks > decks.length ? `${decks.length} of ${totalDecks}` : decks.length})
          </h2>
          {decks.length === 0 ? (
            <p className="text-cs-dim text-sm">No decks.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-cs-border">
              <table className="w-full text-sm">
                <thead className="bg-cs-raised text-cs-ghost">
                  <tr>
                    {['Title', 'Public', 'Hidden', 'Created'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cs-border">
                  {decks.map(d => (
                    <tr key={d.id} className="hover:bg-cs-raised transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/decks/${d.id}`} className="text-cs-blue hover:text-cs-blue-bright">{d.title}</Link>
                      </td>
                      <td className="px-4 py-3 text-cs-dim text-xs">{d.isPublic ? 'Yes' : 'No'}</td>
                      <td className="px-4 py-3 text-xs">{d.isHidden ? <span className="text-cs-danger">Hidden</span> : <span className="text-cs-dim">No</span>}</td>
                      <td className="px-4 py-3 text-cs-dim text-xs">{new Date(d.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="font-semibold text-cs-fg">
            Comments ({totalComments > comments.length ? `${comments.length} of ${totalComments}` : comments.length})
          </h2>
          {comments.length === 0 ? (
            <p className="text-cs-dim text-sm">No comments.</p>
          ) : (
            <ul className="space-y-2">
              {comments.map(c => (
                <li key={c.id} className="bg-cs-surface border border-cs-border rounded-lg p-3 text-sm">
                  <p className="text-cs-fg">{c.comment}</p>
                  <p className="text-cs-dim text-xs mt-1">
                    <Link href={`/decks/${c.deckId}`} className="hover:text-cs-ghost">deck</Link>
                    {' · '}{new Date(c.createdAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ req, params }) => {
  const { default: prisma } = await import('../../../lib/prisma');
  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  const userId = params?.id as string;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true, isAdmin: true, isBanned: true, image: true, createdAt: true,
      decks: { select: { id: true, title: true, isPublic: true, isHidden: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 50 },
      deckComments: { select: { id: true, comment: true, deckId: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 50 },
      _count: { select: { decks: true, deckComments: true } },
    },
  });

  if (!user) return { notFound: true };

  const { decks, deckComments, _count, ...userFields } = user;

  return {
    props: {
      user: { ...userFields, createdAt: userFields.createdAt.toISOString() },
      decks: decks.map(d => ({ ...d, createdAt: d.createdAt.toISOString() })),
      comments: deckComments.map(c => ({ ...c, createdAt: c.createdAt.toISOString() })),
      totalDecks: _count.decks,
      totalComments: _count.deckComments,
      currentAdminId: (token?.id as string | undefined) ?? '',
    },
  };
};
