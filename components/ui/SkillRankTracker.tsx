import { FunctionComponent } from 'react';
import { SkillRankAllocation } from '../../lib/deckRules';

export interface ISkillRankTrackerProps {
  pilotLevel: number;
  usedRanks: SkillRankAllocation;
  availableRanks: SkillRankAllocation;
  remainingRanks: SkillRankAllocation;
  isValid: boolean;
}

const RANK_COLORS = {
  S: { bg: 'bg-cs-surface', border: 'border-red-500', text: 'text-red-400', progress: 'bg-red-500' },
  A: { bg: 'bg-cs-surface', border: 'border-orange-500', text: 'text-orange-400', progress: 'bg-orange-500' },
  B: { bg: 'bg-cs-surface', border: 'border-yellow-500', text: 'text-yellow-400', progress: 'bg-yellow-500' },
  C: { bg: 'bg-cs-surface', border: 'border-green-500', text: 'text-green-400', progress: 'bg-green-500' },
  D: { bg: 'bg-cs-surface', border: 'border-cs-blue', text: 'text-cs-blue-bright', progress: 'bg-cs-blue' },
};

export const SkillRankTracker: FunctionComponent<ISkillRankTrackerProps> = ({
  pilotLevel,
  usedRanks,
  availableRanks,
  remainingRanks,
  isValid,
}) => {
  const totalUsed = Object.values(usedRanks).reduce((sum, n) => sum + n, 0);
  const totalAvailable = Object.values(availableRanks).reduce((sum, n) => sum + n, 0);

  const renderRankRow = (rank: keyof SkillRankAllocation) => {
    const colors = RANK_COLORS[rank];
    const available = availableRanks[rank];
    const remaining = remainingRanks[rank];
    const demand = usedRanks[rank];

    // How much of this rank's pool was actually drawn (for own cards + lent to lower ranks)
    const poolConsumed = available - remaining;
    // How many cards requiring this rank are covered by borrowing from a higher-rank pool
    const coveredByHigher = Math.max(0, demand - available);
    // How many of this rank's pool slots are being used to cover lower-rank cards
    const lentToLower = Math.max(0, poolConsumed - Math.min(demand, available));

    const percentageFilled = available > 0 ? Math.min((poolConsumed / available) * 100, 100) : 0;

    return (
      <div key={rank} className={`p-3 rounded-lg border-2 ${colors.bg} ${colors.border} transition-all duration-200`}>
        {/* Header */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`font-bold text-lg ${colors.text}`}>Rank {rank}</span>
            {available === 0 && (
              <span className="text-xs bg-cs-muted text-white px-2 py-1 rounded">No slots</span>
            )}
            {coveredByHigher > 0 && (
              <span className="text-xs bg-amber-500 text-white px-2 py-1 rounded">
                {rank === 'S'
                  ? `${coveredByHigher} over limit`
                  : `↑ ${coveredByHigher} using higher rank`}
              </span>
            )}
            {lentToLower > 0 && (
              <span className="text-xs bg-purple-500 text-white px-2 py-1 rounded">
                ↓ {lentToLower} covering lower rank
              </span>
            )}
          </div>
          <div className={`text-sm font-semibold ${colors.text} whitespace-nowrap ml-2`}>
            {demand}/{available}
            {remaining > 0 && <span className="text-cs-dim font-normal ml-1">({remaining} left)</span>}
          </div>
        </div>

        {/* Progress bar — shows pool consumption, not raw demand */}
        {available > 0 && (
          <div className="w-full bg-cs-raised rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${colors.progress}`}
              style={{ width: `${percentageFilled}%` }}
            />
          </div>
        )}

        {/* Status line */}
        <div className="mt-2 space-y-0.5">
          {available === 0 && (
            <p className="text-xs text-cs-ghost">
              {rank === 'D'
                ? 'D-rank slots are replaced by higher ranks at this pilot level'
                : `${rank}-rank unlocks at Level ${rank === 'S' ? 2 : rank === 'A' ? 1 : 1}`}
            </p>
          )}
          {available > 0 && demand === 0 && lentToLower === 0 && (
            <p className="text-xs text-cs-dim">{available} slot{available !== 1 ? 's' : ''} available</p>
          )}
          {available > 0 && coveredByHigher > 0 && (
            <p className="text-xs text-amber-700">
              {rank === 'S'
                ? `${coveredByHigher} card${coveredByHigher !== 1 ? 's' : ''} exceed S rank capacity — remove cards or increase pilot level`
                : `${coveredByHigher} card${coveredByHigher !== 1 ? 's' : ''} overflow${coveredByHigher === 1 ? 's' : ''} to a higher rank pool`}
            </p>
          )}
          {available > 0 && lentToLower > 0 && (
            <p className="text-xs text-purple-700">
              {lentToLower} slot{lentToLower !== 1 ? 's' : ''} from this pool covering lower rank cards
            </p>
          )}
          {available > 0 && remaining > 0 && (demand > 0 || lentToLower > 0) && (
            <p className="text-xs text-cs-dim">{remaining} slot{remaining !== 1 ? 's' : ''} still free</p>
          )}
          {available > 0 && remaining === 0 && poolConsumed === available && coveredByHigher === 0 && lentToLower === 0 && (
            <p className="text-xs text-cs-ghost">All {rank}-rank slots used</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-cs-surface p-6 rounded-lg shadow-md">
      <div className="mb-4">
        <h3 className="text-xl font-bold mb-1">Skill Rank Tracker</h3>
        <p className="text-sm text-cs-ghost">
          Pilot Level {pilotLevel} • {totalUsed}/{totalAvailable} ranks used
        </p>
      </div>

      {/* Overall status */}
      <div className={`p-3 rounded-lg mb-4 ${isValid ? 'bg-cs-surface border-2 border-green-500' : 'bg-cs-surface border-2 border-red-500'}`}>
        <div className="flex items-center gap-2">
          <span className={`text-2xl ${isValid ? 'text-green-400' : 'text-red-400'}`}>
            {isValid ? '✓' : '✗'}
          </span>
          <div>
            <p className={`font-semibold ${isValid ? 'text-green-400' : 'text-red-400'}`}>
              {isValid ? 'Rank Usage Valid' : 'Rank Limits Exceeded'}
            </p>
            <p className="text-sm text-cs-ghost">
              {isValid
                ? 'All skill ranks are within available limits'
                : 'Remove cards or increase pilot level to fix'}
            </p>
          </div>
        </div>
      </div>

      {/* Rank rows */}
      <div className="space-y-3">
        {(['S', 'A', 'B', 'C', 'D'] as const).map(renderRankRow)}
      </div>

      {/* Help text */}
      <div className="mt-4 p-3 bg-cs-panel rounded-lg">
        <p className="text-xs text-cs-ghost mb-2"><strong>Skill Rank Rules:</strong></p>
        <ul className="text-xs text-cs-ghost space-y-1 list-disc list-inside">
          <li>Skills, Special Attack Skills, and Ace Special Attacks consume skill ranks</li>
          <li>Weapon-granted Special Attacks are free (unlocked by the weapon purchase)</li>
          <li>A higher rank can substitute for a lower rank requirement</li>
          <li>Substitution uses the closest available higher rank first</li>
          <li>Rank availability changes with pilot level</li>
        </ul>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-cs-border">
        <p className="text-xs font-semibold text-cs-ghost mb-2">Rank Quality:</p>
        <div className="grid grid-cols-5 gap-2 text-xs">
          {(['S', 'A', 'B', 'C', 'D'] as const).map((rank) => (
            <div key={rank} className="text-center">
              <div className={`w-full h-6 rounded flex items-center justify-center font-bold ${RANK_COLORS[rank].bg} ${RANK_COLORS[rank].text} border-2 ${RANK_COLORS[rank].border}`}>
                {rank}
              </div>
              <p className="text-cs-ghost mt-1">
                {rank === 'S' ? 'Best' : rank === 'A' ? 'Great' : rank === 'B' ? 'Good' : rank === 'C' ? 'Fair' : 'Basic'}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-4 text-xs text-cs-ghost">
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded bg-amber-500"></span> Using higher rank
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded bg-purple-500"></span> Covering lower rank
          </span>
        </div>
      </div>
    </div>
  );
};
