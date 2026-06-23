import Link from 'next/link';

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
}

export default function UserTable({ users }: Props) {
  return (
    <div className="overflow-x-auto rounded-lg border border-cs-border">
      <table className="w-full text-sm">
        <thead className="bg-cs-raised text-cs-ghost">
          <tr>
            {['Username', 'Email', 'Role', 'Status', 'Decks', 'Joined'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-cs-border">
          {users.map(u => (
            <tr key={u.id} className="hover:bg-cs-raised transition-colors">
              <td className="px-4 py-3">
                <Link href={`/admin/users/${u.id}`} className="text-cs-blue hover:text-cs-blue-bright">
                  {u.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-cs-ghost">{u.email ?? '—'}</td>
              <td className="px-4 py-3">
                {u.isAdmin ? (
                  <span className="text-xs font-bold text-cs-gold-warm">Admin</span>
                ) : (
                  <span className="text-cs-dim text-xs">User</span>
                )}
              </td>
              <td className="px-4 py-3">
                {u.isBanned ? (
                  <span className="text-xs font-bold text-cs-danger">Banned</span>
                ) : (
                  <span className="text-xs text-cs-dim">Active</span>
                )}
              </td>
              <td className="px-4 py-3 text-cs-ghost">{u._count.decks}</td>
              <td className="px-4 py-3 text-cs-dim text-xs">
                {new Date(u.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
