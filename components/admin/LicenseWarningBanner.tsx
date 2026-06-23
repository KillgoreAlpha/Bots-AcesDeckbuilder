import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

const DISMISS_KEY = 'license-warning-dismissed-at';
const DISMISS_TTL_MS = 24 * 60 * 60 * 1000;

export default function LicenseWarningBanner() {
  const { data: session } = useSession();
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(true);

  const isAdmin = (session?.user as any)?.isAdmin;

  useEffect(() => {
    if (!isAdmin) return;

    const raw = localStorage.getItem(DISMISS_KEY);
    if (raw) {
      const dismissedAt = parseInt(raw, 10);
      if (Date.now() - dismissedAt < DISMISS_TTL_MS) return;
    }
    setDismissed(false);

    fetch('/api/license-status')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && typeof data.daysRemaining === 'number' && data.daysRemaining <= 7) {
          setDaysRemaining(data.daysRemaining);
        }
      })
      .catch(() => {});
  }, [isAdmin]);

  if (!isAdmin || dismissed || daysRemaining === null) return null;

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setDismissed(true);
  };

  const urgent = daysRemaining <= 2;

  return (
    <div className={`w-full px-4 py-2 flex items-center justify-between text-sm font-medium ${urgent ? 'bg-cs-danger text-white' : 'bg-cs-warning/20 border-b border-cs-warning/40 text-cs-warning'}`}>
      <span>
        ⚠️ License expires in <strong>{daysRemaining} day{daysRemaining !== 1 ? 's' : ''}</strong>. Contact your provider to renew.
      </span>
      <button
        onClick={handleDismiss}
        className="ml-4 opacity-70 hover:opacity-100 text-lg leading-none"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}
