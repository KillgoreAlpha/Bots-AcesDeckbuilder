import { useCallback, useMemo, useState } from 'react';
import { DataTable, type Column } from './DataTable';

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
  onDeleteDeck: (id: string, reason: string) => Promise<void>;
  onDeleteComment: (id: number, reason: string) => Promise<void>;
}

function ConfirmDeleteModal({
  label,
  onConfirm,
  onClose,
}: {
  label: string;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function confirm() {
    setLoading(true);
    setError('');
    try {
      await onConfirm(reason);
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center">
      <div className="bg-cs-panel border border-cs-border rounded-xl p-6 w-full max-w-sm space-y-4">
        <h3 className="text-cs-fg font-bold">Delete {label}?</h3>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          rows={2}
          placeholder="Reason (optional)"
          className="w-full bg-cs-raised border border-cs-border rounded-lg p-2 text-cs-fg text-sm resize-none focus:outline-none focus:border-cs-blue"
        />
        {error && <p className="text-cs-danger text-xs">{error}</p>}
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded bg-cs-raised border border-cs-border text-cs-ghost hover:bg-cs-muted transition-colors">
            Cancel
          </button>
          <button onClick={confirm} disabled={loading} className="px-4 py-2 text-sm rounded bg-cs-danger hover:bg-cs-danger/80 text-cs-fg font-medium transition-colors disabled:opacity-50">
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

function deleteButton(onClick: () => void) {
  return (
    <button
      onClick={onClick}
      className="text-xs px-2 py-1 rounded bg-cs-danger/20 border border-cs-danger/40 text-cs-danger hover:bg-cs-danger/30 transition-colors"
    >
      Delete
    </button>
  );
}

const DECK_COLUMNS: Column<AdminDeck>[] = [
  { header: 'Title', cell: d => <span className="text-cs-fg">{d.title}</span> },
  { header: 'Owner', cell: d => <span className="text-cs-ghost">{d.user.name}</span> },
  { header: 'Visibility', cell: d => <span className="text-cs-dim text-xs">{d.isPublic ? 'Public' : 'Private'}</span> },
  { header: 'Created', cell: d => <span className="text-cs-dim text-xs">{new Date(d.createdAt).toLocaleDateString()}</span> },
];

const COMMENT_COLUMNS: Column<AdminComment>[] = [
  { header: 'Comment', cell: c => c.comment, cellClassName: 'px-4 py-3 text-cs-fg max-w-xs truncate' },
  { header: 'Author', cell: c => <span className="text-cs-ghost">{c.user.name}</span> },
  { header: 'Deck', cell: c => c.deckTitle, cellClassName: 'px-4 py-3 text-cs-dim text-xs truncate max-w-[120px]' },
  { header: 'Date', cell: c => <span className="text-cs-dim text-xs">{new Date(c.createdAt).toLocaleDateString()}</span> },
];

export default function ContentTable({ decks, comments, onDeleteDeck, onDeleteComment }: Props) {
  const [tab, setTab] = useState<'decks' | 'comments'>('decks');
  const [pendingDeck, setPendingDeck] = useState<AdminDeck | null>(null);
  const [pendingComment, setPendingComment] = useState<AdminComment | null>(null);

  const requestDeleteDeck = useCallback((deck: AdminDeck) => setPendingDeck(deck), []);
  const requestDeleteComment = useCallback((comment: AdminComment) => setPendingComment(comment), []);

  // Stable across renders so DataTable's row memoization isn't defeated by a
  // fresh renderActions identity every time the parent re-renders (e.g. tab switch).
  const renderDeckActions = useCallback((d: AdminDeck) => deleteButton(() => requestDeleteDeck(d)), [requestDeleteDeck]);
  const renderCommentActions = useCallback((c: AdminComment) => deleteButton(() => requestDeleteComment(c)), [requestDeleteComment]);

  const tabs = useMemo(
    () => (['decks', 'comments'] as const).map(t => ({
      value: t,
      count: t === 'decks' ? decks.length : comments.length,
    })),
    [decks.length, comments.length]
  );

  return (
    <div>
      <div className="flex gap-1 mb-4 border-b border-cs-border">
        {tabs.map(t => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
              tab === t.value
                ? 'text-cs-blue border-b-2 border-cs-blue'
                : 'text-cs-ghost hover:text-cs-fg'
            }`}
          >
            {t.value} ({t.count})
          </button>
        ))}
      </div>

      {tab === 'decks' && (
        <DataTable columns={DECK_COLUMNS} rows={decks} renderActions={renderDeckActions} />
      )}

      {tab === 'comments' && (
        <DataTable columns={COMMENT_COLUMNS} rows={comments} renderActions={renderCommentActions} />
      )}

      {pendingDeck && (
        <ConfirmDeleteModal
          label="Deck"
          onConfirm={r => onDeleteDeck(pendingDeck.id, r)}
          onClose={() => setPendingDeck(null)}
        />
      )}
      {pendingComment && (
        <ConfirmDeleteModal
          label="Comment"
          onConfirm={r => onDeleteComment(pendingComment.id, r)}
          onClose={() => setPendingComment(null)}
        />
      )}
    </div>
  );
}
