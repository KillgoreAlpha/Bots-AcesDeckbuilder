import { useState } from 'react';
import { parseErrorMessage } from '../../lib/adminApi';

interface Props {
  userId: string;
  isBanned: boolean;
  isAdmin: boolean;
  isCurrentAdmin: boolean;
  onSuccess: () => void;
}

async function post(url: string, body?: object) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
}

async function del(url: string, body?: object) {
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res));
}

type Modal = 'ban' | 'delete' | null;

export default function UserActions({ userId, isBanned, isAdmin, isCurrentAdmin, onSuccess }: Props) {
  const [modal, setModal] = useState<Modal>(null);
  const [reason, setReason] = useState('');
  const [hideContent, setHideContent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const base = `/api/admin/users/${userId}`;

  async function run(fn: () => Promise<void>) {
    setLoading(true);
    setError('');
    try {
      await fn();
      setModal(null);
      setReason('');
      setHideContent(false);
      onSuccess();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {isBanned ? (
        <button
          onClick={() => run(() => post(`${base}/unban`))}
          disabled={loading}
          className="px-3 py-1.5 text-sm rounded bg-cs-success/20 border border-cs-success/40 text-cs-success hover:bg-cs-success/30 transition-colors disabled:opacity-50"
        >
          Unban
        </button>
      ) : (
        !isCurrentAdmin && (
          <button
            onClick={() => setModal('ban')}
            className="px-3 py-1.5 text-sm rounded bg-cs-warning/20 border border-cs-warning/40 text-cs-warning hover:bg-cs-warning/30 transition-colors"
          >
            Ban
          </button>
        )
      )}

      {isAdmin ? (
        !isCurrentAdmin && (
          <button
            onClick={() => run(() => post(`${base}/demote`))}
            disabled={loading}
            className="px-3 py-1.5 text-sm rounded bg-cs-raised border border-cs-border text-cs-ghost hover:bg-cs-muted transition-colors disabled:opacity-50"
          >
            Demote
          </button>
        )
      ) : (
        <button
          onClick={() => run(() => post(`${base}/promote`))}
          disabled={loading}
          className="px-3 py-1.5 text-sm rounded bg-cs-raised border border-cs-border text-cs-ghost hover:bg-cs-muted transition-colors disabled:opacity-50"
        >
          Promote to Admin
        </button>
      )}

      {!isCurrentAdmin && (
        <button
          onClick={() => setModal('delete')}
          className="px-3 py-1.5 text-sm rounded bg-cs-danger/20 border border-cs-danger/40 text-cs-danger hover:bg-cs-danger/30 transition-colors"
        >
          Delete User
        </button>
      )}

      {error && <p className="text-cs-danger text-xs w-full mt-1">{error}</p>}

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center">
          <div className="bg-cs-panel border border-cs-border rounded-xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-cs-fg font-bold text-lg">
              {modal === 'ban' ? 'Ban User' : 'Delete User'}
            </h3>

            <div>
              <label className="block text-cs-ghost text-sm mb-1">Reason (optional)</label>
              <textarea
                value={reason}
                onChange={e => setReason(e.target.value)}
                rows={3}
                className="w-full bg-cs-raised border border-cs-border rounded-lg p-2 text-cs-fg text-sm resize-none focus:outline-none focus:border-cs-blue"
                placeholder="Reason for this action…"
              />
            </div>

            {modal === 'ban' && (
              <label className="flex items-center gap-2 text-cs-ghost text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideContent}
                  onChange={e => setHideContent(e.target.checked)}
                  className="accent-cs-blue"
                />
                Also hide this user&apos;s decks
              </label>
            )}

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setModal(null); setReason(''); setHideContent(false); }}
                className="px-4 py-2 text-sm rounded bg-cs-raised border border-cs-border text-cs-ghost hover:bg-cs-muted transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={loading}
                onClick={() => {
                  if (modal === 'ban') {
                    run(() => post(`${base}/ban`, { reason, hideContent }));
                  } else {
                    run(() => del(base, { reason }));
                  }
                }}
                className={`px-4 py-2 text-sm rounded font-medium transition-colors disabled:opacity-50 ${
                  modal === 'delete'
                    ? 'bg-cs-danger hover:bg-cs-danger/80 text-cs-fg'
                    : 'bg-cs-warning/40 hover:bg-cs-warning/50 text-cs-warning'
                }`}
              >
                {loading ? 'Working…' : modal === 'ban' ? 'Confirm Ban' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
