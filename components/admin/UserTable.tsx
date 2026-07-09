import Link from 'next/link';
import { memo } from 'react';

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

const UserRow = memo(function UserRow({ user }: { user: AdminUser }) {
  return (
    <tr className="hover:bg-cs-raised transition-colors">
      <td className="px-4 py-3">
        <Link href={`/admin/users/${user.id}`} className="text-cs-blue hover:text-cs-blue-bright">
          {user.name}
        </Link>
      </td>
      <td className="px-4 py-3 text-cs-ghost">{user.email ?? '—'}</td>
      <td className="px-4 py-3">
        {user.isAdmin ? (
          <span className="text-xs font-bold text-cs-gold-warm">Admin</span>
        ) : (
          <span className="text-cs-dim text-xs">User</span>
        )}
      </td>
      <td className="px-4 py-3">
        {user.isBanned ? (
          <span className="text-xs font-bold text-cs-danger">Banned</span>
        ) : (
          <span className="text-xs text-cs-dim">Active</span>
        )}
      </td>
      <td className="px-4 py-3 text-cs-ghost">{user._count.decks}</td>
      <td className="px-4 py-3 text-cs-dim text-xs">
        {new Date(user.createdAt).toLocaleDateString()}
      </td>
    </tr>
  );
});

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
            <UserRow key={u.id} user={u} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
