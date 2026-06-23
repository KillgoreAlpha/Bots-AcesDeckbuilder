import { useState } from 'react';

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

export default function ContentTable({ decks, comments, onDeleteDeck, onDeleteComment }: Props) {
  const [tab, setTab] = useState<'decks' | 'comments'>('decks');
  const [pendingDeck, setPendingDeck] = useState<string | null>(null);
  const [pendingComment, setPendingComment] = useState<number | null>(null);

  return (
    <div>
      <div className="flex gap-1 mb-4 border-b border-cs-border">
        {(['decks', 'comments'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
              tab === t
                ? 'text-cs-blue border-b-2 border-cs-blue'
                : 'text-cs-ghost hover:text-cs-fg'
            }`}
          >
            {t} ({t === 'decks' ? decks.length : comments.length})
          </button>
        ))}
      </div>

      {tab === 'decks' && (
        <div className="overflow-x-auto rounded-lg border border-cs-border">
          <table className="w-full text-sm">
            <thead className="bg-cs-raised text-cs-ghost">
              <tr>
                {['Title', 'Owner', 'Visibility', 'Created', ''].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {decks.map(d => (
                <tr key={d.id} className="hover:bg-cs-raised transition-colors">
                  <td className="px-4 py-3 text-cs-fg">{d.title}</td>
                  <td className="px-4 py-3 text-cs-ghost">{d.user.name}</td>
                  <td className="px-4 py-3 text-cs-dim text-xs">{d.isPublic ? 'Public' : 'Private'}</td>
                  <td className="px-4 py-3 text-cs-dim text-xs">{new Date(d.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setPendingDeck(d.id)}
                      className="text-xs px-2 py-1 rounded bg-cs-danger/20 border border-cs-danger/40 text-cs-danger hover:bg-cs-danger/30 transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'comments' && (
        <div className="overflow-x-auto rounded-lg border border-cs-border">
          <table className="w-full text-sm">
            <thead className="bg-cs-raised text-cs-ghost">
              <tr>
                {['Comment', 'Author', 'Deck', 'Date', ''].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-cs-border">
              {comments.map(c => (
                <tr key={c.id} className="hover:bg-cs-raised transition-colors">
                  <td className="px-4 py-3 text-cs-fg max-w-xs truncate">{c.comment}</td>
                  <td className="px-4 py-3 text-cs-ghost">{c.user.name}</td>
                  <td className="px-4 py-3 text-cs-dim text-xs truncate max-w-[120px]">{c.deckTitle}</td>
                  <td className="px-4 py-3 text-cs-dim text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setPendingComment(c.id)}
                      className="text-xs px-2 py-1 rounded bg-cs-danger/20 border border-cs-danger/40 text-cs-danger hover:bg-cs-danger/30 transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pendingDeck && (
        <ConfirmDeleteModal
          label="Deck"
          onConfirm={r => onDeleteDeck(pendingDeck, r)}
          onClose={() => setPendingDeck(null)}
        />
      )}
      {pendingComment !== null && (
        <ConfirmDeleteModal
          label="Comment"
          onConfirm={r => onDeleteComment(pendingComment, r)}
          onClose={() => setPendingComment(null)}
        />
      )}
    </div>
  );
}
