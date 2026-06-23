const ACTION_LABELS: Record<string, string> = {
  ban: 'Banned user',
  unban: 'Unbanned user',
  delete_user: 'Deleted user',
  delete_deck: 'Deleted deck',
  delete_comment: 'Deleted comment',
  promote: 'Promoted to admin',
  demote: 'Demoted from admin',
  resolve_bug: 'Resolved bug',
};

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
  logs: LogEntry[];
}

export default function AuditLog({ logs }: Props) {
  if (logs.length === 0) {
    return <p className="text-cs-dim text-sm">No admin actions yet.</p>;
  }

  return (
    <ul className="space-y-2">
      {logs.map(log => (
        <li key={log.id} className="flex items-start gap-3 text-sm">
          <span className="text-cs-dim text-xs shrink-0 mt-0.5 min-w-[80px]">
            {new Date(log.createdAt).toLocaleDateString()}
          </span>
          <span className="text-cs-ghost">
            <span className="text-cs-blue">{log.admin.name}</span>
            {' '}
            {ACTION_LABELS[log.action] ?? log.action}
            {' '}
            <span className="text-cs-dim text-xs">({log.targetType} {log.targetId})</span>
            {log.reason && (
              <span className="text-cs-dim"> — {log.reason}</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
