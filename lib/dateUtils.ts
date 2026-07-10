/**
 * Shared "time ago" formatting, used by any feed/list that shows when
 * something happened (activity feed, user profile deck list, search
 * results). Centralizing this avoids each caller drifting slightly out
 * of sync — e.g. one earlier copy of this logic had no ">1 year" case
 * at all.
 */
export interface RelativeTimeOptions {
  /** Use "Today"/"Yesterday" instead of "0d ago"/"1d ago" for very recent dates. */
  useTodayYesterday?: boolean;
  /** Add just now/Xm/Xh granularity below the day level (for fast-moving feeds). */
  fineGrained?: boolean;
}

export function formatRelativeTime(
  dateString: string,
  options: RelativeTimeOptions = {}
): string {
  const { useTodayYesterday = false, fineGrained = false } = options;
  const diffMs = Date.now() - new Date(dateString).getTime();

  if (fineGrained) {
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    if (diffSec < 60) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
  }

  const diffDays = Math.floor(diffMs / 86400000);
  if (useTodayYesterday) {
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
  }
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}
