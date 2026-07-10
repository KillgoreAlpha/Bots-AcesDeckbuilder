import { FunctionComponent } from 'react';

export interface StatBlockProps {
  value: string | number;
  label: string;
  colorClass?: string;
  size?: 'xl' | 'lg' | 'md' | 'sm';
}

// Shared by every "big number + label" stat display (CardPopularity,
// DeckStats, ...) — adding a stat anywhere is one array entry instead of a
// copy-pasted "text-center" block, and size variants live in one place.
const SIZE_CLASSES: Record<NonNullable<StatBlockProps['size']>, { value: string; label: string }> = {
  xl: { value: 'text-3xl font-bold', label: 'text-sm' },
  lg: { value: 'text-2xl font-bold', label: 'text-sm' },
  md: { value: 'text-xl font-bold', label: 'text-xs' },
  sm: { value: 'text-sm font-semibold', label: 'text-sm' },
};

export const StatBlock: FunctionComponent<StatBlockProps> = ({
  value,
  label,
  colorClass = 'text-cs-fg',
  size = 'lg',
}) => {
  const classes = SIZE_CLASSES[size];
  return (
    <div className="text-center">
      <div className={`${classes.value} ${colorClass}`}>{value}</div>
      <div className={`${classes.label} text-cs-ghost`}>{label}</div>
    </div>
  );
};

export default StatBlock;
