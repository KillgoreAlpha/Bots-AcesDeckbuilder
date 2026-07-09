import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import BugTicket from '../../components/admin/BugTicket';
import { parseErrorMessage } from '../../lib/adminApi';

interface Bug {
  id: string;
  timestamp: string;
  description: string;
  username: string | null;
}

interface Props {
  initialBugs: Bug[];
}

export default function AdminBugsPage({ initialBugs }: Props) {
  const [bugs, setBugs] = useState(initialBugs);

  const handleResolve = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/bugs/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await parseErrorMessage(res));
    setBugs(prev => prev.filter(b => b.id !== id));
  }, []);

  return (
    <div className="min-h-screen bg-cs-deep text-cs-fg">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="text-cs-dim hover:text-cs-ghost text-sm">← Dashboard</Link>
          <h1 className="text-2xl font-bold">Bug Reports ({bugs.length})</h1>
        </div>
        {bugs.length === 0 ? (
          <p className="text-cs-dim">No open bug reports.</p>
        ) : (
          <div className="space-y-3">
            {bugs.map(bug => (
              <BugTicket key={bug.id} bug={bug} onResolve={handleResolve} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const { default: prisma } = await import('../../lib/prisma');

  const bugs = await prisma.bugReport.findMany({ orderBy: { createdAt: 'desc' } });

  return {
    props: {
      initialBugs: bugs.map(b => ({
        id: b.id,
        timestamp: b.createdAt.toISOString(),
        description: b.description,
        username: b.username,
      })),
    },
  };
};
