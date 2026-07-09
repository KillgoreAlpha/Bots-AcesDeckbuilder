import { memo, type ReactNode } from 'react';

// Column config shared by every admin table (moderation queues, per-user
// deck/comment lists, and any future entity list) so adding a table is
// column definitions + a row type, not a copy-pasted <table> block.
export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  cellClassName?: string;
}

export interface DataTableProps<T extends { id: string | number }> {
  columns: Column<T>[];
  rows: T[];
  /** Optional trailing actions cell (e.g. a Delete button). Omit for read-only tables. */
  renderActions?: (row: T) => ReactNode;
}

function DataTableRowInner<T extends { id: string | number }>({
  row,
  columns,
  renderActions,
}: {
  row: T;
  columns: Column<T>[];
  renderActions?: (row: T) => ReactNode;
}) {
  return (
    <tr className="hover:bg-cs-raised transition-colors">
      {columns.map((col, i) => (
        <td key={i} className={col.cellClassName ?? 'px-4 py-3'}>
          {col.cell(row)}
        </td>
      ))}
      {renderActions && <td className="px-4 py-3">{renderActions(row)}</td>}
    </tr>
  );
}
// Rows are memoized so a state change elsewhere in the parent (opening a
// modal, switching tabs) doesn't re-render every other row in a large table.
const DataTableRow = memo(DataTableRowInner) as typeof DataTableRowInner;

export function DataTable<T extends { id: string | number }>({ columns, rows, renderActions }: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-lg border border-cs-border">
      <table className="w-full text-sm">
        <thead className="bg-cs-raised text-cs-ghost">
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="px-4 py-3 text-left font-medium">{col.header}</th>
            ))}
            {renderActions && <th className="px-4 py-3 text-left font-medium" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-cs-border">
          {rows.map(row => (
            <DataTableRow key={row.id} row={row} columns={columns} renderActions={renderActions} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
