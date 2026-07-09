import { FunctionComponent } from 'react';
import { PILOT_LEVEL_COSTS, getSkillRanksForLevel } from '../../lib/deckRules';

interface IPilotLevelSelectorProps {
  selectedLevel: number;
  onLevelChange: (level: number) => void;
  disabled?: boolean;
}

const SKILL_RANK_COLORS = ['text-red-600', 'text-orange-600', 'text-yellow-600', 'text-green-600', 'text-cs-blue'];

export const PilotLevelSelector: FunctionComponent<IPilotLevelSelectorProps> = ({
  selectedLevel,
  onLevelChange,
  disabled = false,
}) => {
  return (
    <div className="bg-cs-surface p-4 rounded-lg shadow-md">
      <h3 className="text-lg font-bold mb-3">Pilot Level</h3>
      
      <div className="mb-4">
        <label htmlFor="pilotLevel" className="block text-sm font-medium text-cs-ghost mb-2">
          Select Pilot Rank (1-10)
        </label>
        <select
          id="pilotLevel"
          name="pilotLevel"
          value={selectedLevel}
          onChange={(e) => onLevelChange(parseInt(e.target.value))}
          disabled={disabled}
          className="w-full px-3 py-2 border border-cs-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary disabled:bg-cs-surface disabled:cursor-not-allowed"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
            <option key={level} value={level}>
              Level {level} - {PILOT_LEVEL_COSTS[level]} BP
            </option>
          ))}
        </select>
      </div>

      {/* Visual Display */}
      <div className="bg-cs-panel p-3 rounded border border-cs-border">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-cs-ghost">Current Level:</span>
          <span className="text-2xl font-bold text-primary">{selectedLevel}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-cs-ghost">Build Point Cost:</span>
          <span className="text-xl font-bold text-red-600">
            {PILOT_LEVEL_COSTS[selectedLevel]} BP
          </span>
        </div>
        
        {/* Level progression bar */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-cs-dim mb-1">
            <span>Level 1</span>
            <span>Level 10</span>
          </div>
          <div className="w-full bg-cs-raised rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(selectedLevel / 10) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Skill Ranks Info */}
      <div className="mt-4 p-3 bg-cs-panel border border-cs-border rounded">
        <h4 className="text-sm font-bold text-cs-fg mb-2">Skill Ranks Available:</h4>
        <div className="grid grid-cols-5 gap-2 text-center text-sm">
          {(() => {
            const ranks = getSkillRanksForLevel(selectedLevel);
            return (['S', 'A', 'B', 'C', 'D'] as const).map((rank, i) => (
              <div key={rank}>
                <div className={`font-bold ${SKILL_RANK_COLORS[i]}`}>{rank}</div>
                <div className="text-cs-ghost">{ranks[rank]}</div>
              </div>
            ));
          })()}
        </div>
        <p className="text-xs text-cs-ghost mt-2 italic">
          Higher pilot levels unlock more skill ranks for your Pilot Deck
        </p>
      </div>
    </div>
  );
};
