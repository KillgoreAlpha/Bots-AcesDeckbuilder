import { memo, useState } from 'react';

interface Bug {
  id: string;
  timestamp: string;
  description: string;
  username: string | null;
}

interface Props {
  bug: Bug;
  onResolve: (id: string) => Promise<void>;
}

function BugTicket({ bug, onResolve }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function resolve() {
    setLoading(true);
    setError('');
    try {
      await onResolve(bug.id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-cs-surface border border-cs-border rounded-lg p-4 space-y-2">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-cs-dim">
            <span>{bug.username ?? 'Anonymous'}</span>
            <span>·</span>
            <span>{new Date(bug.timestamp).toLocaleString()}</span>
          </div>
          <p className="text-cs-fg text-sm whitespace-pre-wrap">{bug.description}</p>
          {error && <p className="text-cs-danger text-xs">{error}</p>}
        </div>
        <button
          onClick={resolve}
          disabled={loading}
          className="shrink-0 px-3 py-1.5 text-xs rounded bg-cs-success/20 border border-cs-success/40 text-cs-success hover:bg-cs-success/30 transition-colors disabled:opacity-50"
        >
          {loading ? 'Resolving…' : 'Resolve'}
        </button>
      </div>
    </div>
  );
}

export default memo(BugTicket);
