import React from 'react';

// Simple SVG icons
const AlertTriangle = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.502 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
);

const CheckCircle = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const XCircle = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

interface CopyLimitInfo {
  cardName: string;
  cardType: 'weapon' | 'attack' | 'skill' | 'sub_system' | 'terrain';
  currentCopies: number;
  maxCopies: number;
  isSpecialAttack?: boolean;
  isAceSpecial?: boolean;
  weaponName?: string; // For special attacks tied to weapons
  subSystemType?: string; // For sub-systems with special rules
}

interface CopyLimitDisplayProps {
  copyLimits: CopyLimitInfo[];
  className?: string;
  showOnlyViolations?: boolean;
}

export const CopyLimitDisplay: React.FC<CopyLimitDisplayProps> = ({
  copyLimits,
  className = "",
  showOnlyViolations = false
}) => {
  // Filter based on showOnlyViolations
  const displayLimits = showOnlyViolations 
    ? copyLimits.filter(limit => limit.currentCopies > limit.maxCopies)
    : copyLimits;

  if (displayLimits.length === 0) {
    if (showOnlyViolations) {
      return (
        <div className={`bg-cs-surface border border-green-600 rounded-lg p-3 ${className}`}>
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-400" />
            <span className="text-sm text-green-400 font-medium">All copy limits satisfied</span>
          </div>
        </div>
      );
    }
    return null;
  }

  const getCopyLimitStatus = (current: number, max: number) => {
    if (current > max) {
      return {
        color: 'red',
        icon: XCircle,
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        iconColor: 'text-red-600'
      };
    } else if (current === max) {
      return {
        color: 'yellow',
        icon: AlertTriangle,
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        iconColor: 'text-yellow-600'
      };
    } else {
      return {
        color: 'green',
        icon: CheckCircle,
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        iconColor: 'text-green-600'
      };
    }
  };

  const getCardTypeLabel = (cardType: string) => {
    switch (cardType) {
      case 'weapon': return 'Weapon';
      case 'attack': return 'Attack';
      case 'skill': return 'Skill';
      case 'sub_system': return 'Sub-System';
      case 'terrain': return 'Terrain';
      default: return 'Card';
    }
  };

  const getCopyLimitReason = (limit: CopyLimitInfo) => {
    if (limit.cardType === 'terrain') {
      return 'Exactly 1 terrain required';
    } else if (limit.cardType === 'skill') {
      return limit.isAceSpecial ? 'Ace Special limit' : 'Skill copy limit';
    } else if (limit.cardType === 'attack' && limit.isSpecialAttack) {
      return limit.weaponName 
        ? `Special Attack for ${limit.weaponName}`
        : 'Special Attack copy limit';
    } else if (limit.cardType === 'sub_system') {
      if (limit.subSystemType === 'Support Unit' || limit.subSystemType === 'Hazard') {
        return 'Multiple copies allowed';
      }
      return 'Sub-System copy limit';
    } else if (limit.cardType === 'weapon') {
      return 'Weapon copy limit';
    }
    return 'Copy limit';
  };

  const violationCount = displayLimits.filter(limit => limit.currentCopies > limit.maxCopies).length;
  const warningCount = displayLimits.filter(limit => 
    limit.currentCopies === limit.maxCopies && limit.maxCopies > 0
  ).length;

  return (
    <div className={`border border-cs-border rounded-lg p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-cs-fg flex items-center">
          Copy Limits
          {violationCount > 0 && (
            <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
              {violationCount} violation{violationCount !== 1 ? 's' : ''}
            </span>
          )}
          {warningCount > 0 && violationCount === 0 && (
            <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
              {warningCount} at limit
            </span>
          )}
        </h3>
      </div>

      <div className="space-y-2">
        {displayLimits.map((limit, index) => {
          const status = getCopyLimitStatus(limit.currentCopies, limit.maxCopies);
          const StatusIcon = status.icon;
          
          return (
            <div key={index} className={`flex items-center justify-between p-2 rounded-lg ${status.bgColor}`}>
              <div className="flex items-center space-x-3">
                <StatusIcon className={`h-4 w-4 ${status.iconColor}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className={`text-sm font-medium ${status.textColor} truncate`}>
                      {limit.cardName}
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-cs-surface text-cs-fg">
                      {getCardTypeLabel(limit.cardType)}
                    </span>
                  </div>
                  <div className="text-xs text-cs-ghost mt-1">
                    {getCopyLimitReason(limit)}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className={`text-sm font-bold ${status.textColor}`}>
                  {limit.currentCopies}/{limit.maxCopies}
                </div>
                {limit.currentCopies > limit.maxCopies && (
                  <span className="text-xs text-red-600 font-medium">
                    Over by {limit.currentCopies - limit.maxCopies}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!showOnlyViolations && (
        <div className="mt-3 pt-3 border-t border-cs-border">
          <div className="text-xs text-cs-ghost">
            <div className="flex flex-wrap gap-4">
              <span>• Skills: 3 copies max</span>
              <span>• Ace Specials: 3 copies max</span>
              <span>• Sub-Systems: 1 copy max*</span>
              <span>• Special Attacks: 1 per weapon</span>
              <span>• Terrain: Exactly 1</span>
            </div>
            <div className="mt-1 text-cs-dim">
              *Support Units and Hazards allow multiple copies
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CopyLimitDisplay;