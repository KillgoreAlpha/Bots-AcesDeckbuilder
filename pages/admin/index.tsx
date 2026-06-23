import { GetServerSideProps } from 'next';
import Link from 'next/link';
import AuditLog from '../../components/admin/AuditLog';

interface Stats {
  totalUsers: number;
  bannedUsers: number;
  totalDecks: number;
  openBugs: number;
}

interface LogEntry {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string | null;
  createdAt: string;
  admin: { name: string };
}

interface Props {
  stats: Stats;
  recentLogs: LogEntry[];
}

const NAV = [
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/content', label: 'Content' },
  { href: '/admin/bugs', label: 'Bug Reports' },
];

export default function AdminDashboard({ stats, recentLogs }: Props) {
  return (
    <div className="min-h-screen bg-cs-deep text-cs-fg">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-cs-fg">Admin Dashboard</h1>
          <nav className="flex gap-2">
            {NAV.map(n => (
              <Link
                key={n.href}
                href={n.href}
                className="px-3 py-1.5 text-sm rounded bg-cs-raised border border-cs-border text-cs-ghost hover:text-cs-fg hover:bg-cs-muted transition-colors"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Banned', value: stats.bannedUsers, accent: stats.bannedUsers > 0 ? 'text-cs-danger' : undefined },
            { label: 'Total Decks', value: stats.totalDecks },
            { label: 'Open Bugs', value: stats.openBugs, accent: stats.openBugs > 0 ? 'text-cs-warning' : undefined },
          ].map(s => (
            <div key={s.label} className="bg-cs-surface border border-cs-border rounded-xl p-4 space-y-1">
              <p className="text-cs-dim text-xs">{s.label}</p>
              <p className={`text-2xl font-bold ${s.accent ?? 'text-cs-fg'}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-cs-surface border border-cs-border rounded-xl p-6 space-y-4">
          <h2 className="text-cs-fg font-semibold">Recent Actions</h2>
          <AuditLog logs={recentLogs} />
        </div>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const { default: prisma } = await import('../../lib/prisma');

  const [totalUsers, bannedUsers, totalDecks, openBugsData, logsData] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isBanned: true } }),
    prisma.deck.count(),
    (async () => {
      const fs = await import('fs');
      const path = await import('path');
      try {
        const raw = fs.default.readFileSync(path.default.join(process.cwd(), 'public', 'bugs.json'), 'utf-8');
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.length : 0;
      } catch { return 0; }
    })(),
    prisma.adminLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { admin: { select: { name: true } } },
    }),
  ]);

  return {
    props: {
      stats: { totalUsers, bannedUsers, totalDecks, openBugs: openBugsData },
      recentLogs: logsData.map(l => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      })),
    },
  };
};
