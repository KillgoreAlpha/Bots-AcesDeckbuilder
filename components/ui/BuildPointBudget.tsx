import { FunctionComponent } from 'react';

interface IBuildPointBudgetProps {
  currentBuildPoints: number;
  maxBuildPoints?: number;
  pilotLevelCost: number;
  showBreakdown?: boolean;
}

export const BuildPointBudget: FunctionComponent<IBuildPointBudgetProps> = ({
  currentBuildPoints,
  maxBuildPoints = 750,
  pilotLevelCost,
  showBreakdown = true,
}) => {
  const equipmentBuildPoints = currentBuildPoints - pilotLevelCost;
  const remainingBuildPoints = maxBuildPoints - currentBuildPoints;
  const percentageUsed = (currentBuildPoints / maxBuildPoints) * 100;
  const isOverBudget = currentBuildPoints > maxBuildPoints;
  const isAtLimit = remainingBuildPoints === 0 && !isOverBudget;
  const isNearLimit = percentageUsed >= 90 && !isOverBudget && !isAtLimit;

  // Determine progress bar color
  let progressBarColor = 'bg-green-500';
  if (isOverBudget) {
    progressBarColor = 'bg-red-500';
  } else if (isAtLimit) {
    progressBarColor = 'bg-cs-blue';
  } else if (isNearLimit) {
    progressBarColor = 'bg-yellow-500';
  } else if (percentageUsed >= 75) {
    progressBarColor = 'bg-orange-500';
  }

  // Determine status message
  let statusMessage = 'Within Budget';
  let statusColor = 'text-green-600';
  let statusIcon = '✓';

  if (isOverBudget) {
    statusMessage = 'Over Budget!';
    statusColor = 'text-red-600';
    statusIcon = '✗';
  } else if (isAtLimit) {
    statusMessage = 'Budget Full';
    statusColor = 'text-cs-blue';
    statusIcon = '✓';
  } else if (isNearLimit) {
    statusMessage = 'Near Limit';
    statusColor = 'text-yellow-600';
    statusIcon = '⚠';
  }

  return (
    <div className="bg-cs-surface p-4 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold">Build Point Budget</h3>
        <span className={`font-bold ${statusColor}`}>
          {statusIcon} {statusMessage}
        </span>
      </div>

      {/* Main Budget Display */}
      <div className="mb-4">
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-sm font-medium text-cs-ghost">Total Used:</span>
          <div className="text-right">
            <span className={`text-3xl font-bold ${isOverBudget ? 'text-red-600' : 'text-cs-fg'}`}>
              {currentBuildPoints}
            </span>
            <span className="text-lg text-cs-dim"> / {maxBuildPoints} BP</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative w-full bg-cs-raised rounded-full h-6 overflow-hidden">
          <div
            className={`h-6 rounded-full transition-all duration-300 ${progressBarColor}`}
            style={{ width: `${Math.min(percentageUsed, 100)}%` }}
          >
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              {percentageUsed.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Remaining Display */}
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-cs-ghost">Remaining:</span>
          <span className={`text-xl font-bold ${
            remainingBuildPoints < 0
              ? 'text-red-600'
              : remainingBuildPoints === 0
                ? 'text-cs-blue'
                : remainingBuildPoints < 50
                  ? 'text-yellow-600'
                  : 'text-green-600'
          }`}>
            {remainingBuildPoints >= 0 ? remainingBuildPoints : 0} BP
          </span>
        </div>
      </div>

      {/* Breakdown */}
      {showBreakdown && (
        <div className="space-y-2 pt-3 border-t border-cs-border">
          <h4 className="text-sm font-bold text-cs-ghost mb-2">Breakdown:</h4>
          
          <div className="flex justify-between items-center bg-cs-panel p-2 rounded">
            <span className="text-sm text-cs-ghost">Pilot Level Cost:</span>
            <span className="font-bold text-cs-blue-bright">{pilotLevelCost} BP</span>
          </div>

          <div className="flex justify-between items-center bg-cs-surface p-2 rounded">
            <span className="text-sm text-cs-ghost">Equipment Cost:</span>
            <span className="font-bold text-primary">{equipmentBuildPoints} BP</span>
          </div>

          {/* Warning Messages */}
          {isOverBudget && (
            <div className="mt-3 p-3 bg-red-950/40 border border-red-800 rounded">
              <p className="text-sm text-red-400 font-medium">
                ⚠️ Your deck exceeds the {maxBuildPoints} BP limit by {currentBuildPoints - maxBuildPoints} BP. 
                Remove equipment or lower your pilot level.
              </p>
            </div>
          )}

          {isAtLimit && (
            <div className="mt-3 p-3 bg-cs-panel border border-cs-border rounded">
              <p className="text-sm text-cs-blue-bright font-medium">
                Your deck uses all {maxBuildPoints} BP.
              </p>
            </div>
          )}

          {isNearLimit && (
            <div className="mt-3 p-3 bg-yellow-950/40 border border-yellow-700 rounded">
              <p className="text-sm text-yellow-400">
                ⚠️ You&apos;re near the build point limit. Only {remainingBuildPoints} BP remaining.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Budget Guide */}
      <div className="mt-4 p-3 bg-cs-panel border border-cs-border rounded text-xs text-cs-ghost">
        <p className="font-medium mb-1">Budget Guide:</p>
        <ul className="space-y-1">
          <li>• Pilot Level: 0-270 BP (Level 1-10)</li>
          <li>• Weapons: Build points per weapon</li>
          <li>• Sub-Systems: Cost per sub-system</li>
          <li>• Attacks: 0 BP (Special Attacks unlocked by weapon purchase)</li>
          <li>• Skills: 0 BP (uses skill ranks)</li>
          <li>• Terrain: 0 BP (required, no cost)</li>
        </ul>
      </div>
    </div>
  );
};
