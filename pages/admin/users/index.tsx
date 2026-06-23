import { GetServerSideProps } from 'next';
import Link from 'next/link';
import UserTable from '../../../components/admin/UserTable';

interface AdminUser {
  id: string;
  name: string;
  email: string | null;
  isAdmin: boolean;
  isBanned: boolean;
  createdAt: string;
  _count: { decks: number };
}

interface Props {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
}

export default function AdminUsersPage({ users, total, page, pageSize }: Props) {
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="min-h-screen bg-cs-deep text-cs-fg">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="text-cs-dim hover:text-cs-ghost text-sm">← Dashboard</Link>
          <h1 className="text-2xl font-bold">Users ({total})</h1>
        </div>
        <UserTable users={users} />
        {totalPages > 1 && (
          <div className="flex gap-2 justify-center">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <Link
                key={p}
                href={`/admin/users?page=${p}`}
                className={`px-3 py-1.5 text-sm rounded border transition-colors ${
                  p === page
                    ? 'bg-cs-blue border-cs-blue text-white'
                    : 'bg-cs-raised border-cs-border text-cs-ghost hover:bg-cs-muted'
                }`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  const { default: prisma } = await import('../../../lib/prisma');
  const PAGE_SIZE = 50;
  const page = Math.max(1, parseInt((query.page as string) ?? '1', 10));
  const skip = (page - 1) * PAGE_SIZE;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: PAGE_SIZE,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, name: true, email: true, isAdmin: true, isBanned: true, createdAt: true,
        _count: { select: { decks: true } },
      },
    }),
    prisma.user.count(),
  ]);

  return {
    props: {
      users: users.map(u => ({ ...u, createdAt: u.createdAt.toISOString() })),
      total,
      page,
      pageSize: PAGE_SIZE,
    },
  };
};
