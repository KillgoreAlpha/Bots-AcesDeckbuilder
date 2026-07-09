import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useMemo } from 'react';
import UserTable from '../../../components/admin/UserTable';

// How many page numbers to show on each side of the current page. Keeps the
// pager bounded (a handful of links) no matter how many total pages exist,
// instead of rendering one <Link> per page.
const PAGE_SIBLINGS = 2;

type PageEntry = number | 'ellipsis';

function getPageEntries(current: number, total: number): PageEntry[] {
  if (total <= PAGE_SIBLINGS * 2 + 3) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>([1, total, current]);
  for (let i = 1; i <= PAGE_SIBLINGS; i++) {
    if (current - i >= 1) pages.add(current - i);
    if (current + i <= total) pages.add(current + i);
  }
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const entries: PageEntry[] = [];
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) entries.push('ellipsis');
    entries.push(page);
  });
  return entries;
}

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
  const pageEntries = useMemo(() => getPageEntries(page, totalPages), [page, totalPages]);

  return (
    <div className="min-h-screen bg-cs-deep text-cs-fg">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="text-cs-dim hover:text-cs-ghost text-sm">← Dashboard</Link>
          <h1 className="text-2xl font-bold">Users ({total})</h1>
        </div>
        <UserTable users={users} />
        {totalPages > 1 && (
          <div className="flex gap-2 justify-center items-center">
            {pageEntries.map((entry, i) =>
              entry === 'ellipsis' ? (
                <span key={`ellipsis-${i}`} className="text-cs-dim px-1">…</span>
              ) : (
                <Link
                  key={entry}
                  href={`/admin/users?page=${entry}`}
                  className={`px-3 py-1.5 text-sm rounded border transition-colors ${
                    entry === page
                      ? 'bg-cs-blue border-cs-blue text-white'
                      : 'bg-cs-raised border-cs-border text-cs-ghost hover:bg-cs-muted'
                  }`}
                >
                  {entry}
                </Link>
              )
            )}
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
