import React, { useState } from 'react';
import { DeckValidationStatus } from '../ui/DeckValidationStatus';
import { BuildPointBudget } from '../ui/BuildPointBudget';
import { CopyLimitDisplay } from '../ui/CopyLimitDisplay';

// Simple SVG icons
const CheckCircle = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const AlertTriangle = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.864-.833-2.464 0L4.732 8.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
);

const Eye = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const Save = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
  </svg>
);

const Edit3 = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

const FileText = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const Target = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const Zap = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const Globe = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

interface DeckSummary {
  deckName: string;
  pilotLevel: number;
  totalBuildPoints: number;
  usedBuildPoints: number;
  weaponsCount: number;
  subSystemsCount: number;
  pilotDeckSize: number;
  terrain: string;
  skillRankCounts: Record<string, { used: number; available: number }>;
}

interface BuildPointBreakdown {
  weapons: number;
  subSystems: number;
  pilotLevel: number;
  total: number;
}

interface CopyLimitInfo {
  cardName: string;
  cardType: 'weapon' | 'attack' | 'skill' | 'sub_system' | 'terrain';
  currentCopies: number;
  maxCopies: number;
  isSpecialAttack?: boolean;
  isAceSpecial?: boolean;
  weaponName?: string;
  subSystemType?: string;
}

interface DeckSummaryPhaseProps {
  deckSummary: DeckSummary;
  validation: any;
  buildPointData: BuildPointBreakdown;
  copyLimitData?: CopyLimitInfo[];
  onSaveDeck: () => void;
  onEditPhase: (phase: 'bot' | 'pilot' | 'terrain') => void;
  onPreviewDeck: () => void;
  isValid: boolean;
  isSaving?: boolean;
  className?: string;
}

export const DeckSummaryPhase: React.FC<DeckSummaryPhaseProps> = ({
  deckSummary,
  validation,
  buildPointData,
  copyLimitData,
  onSaveDeck,
  onEditPhase,
  onPreviewDeck,
  isValid,
  isSaving = false,
  className = ""
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const hasErrors = validation?.errors?.length > 0;
  const hasWarnings = validation?.warnings?.length > 0;
  const canSave = isValid && !hasErrors;

  // Calculate completion percentages
  const buildPointPercentage = (deckSummary.usedBuildPoints / deckSummary.totalBuildPoints) * 100;
  const pilotDeckPercentage = (deckSummary.pilotDeckSize / 60) * 100;
  const remainingBP = deckSummary.totalBuildPoints - deckSummary.usedBuildPoints;

  return (
    <div className={`bg-cs-surface rounded-lg border border-cs-border ${className}`}>
      {/* Header */}
      <div className="border-b border-cs-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <FileText className="h-8 w-8 text-cs-blue" />
              <h2 className="text-2xl font-bold text-cs-fg">Deck Summary</h2>
              {canSave && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-800 rounded-full">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Ready to Save</span>
                </div>
              )}
              {hasErrors && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-red-100 text-red-800 rounded-full">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">Has Errors</span>
                </div>
              )}
              {!hasErrors && hasWarnings && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">Has Warnings</span>
                </div>
              )}
            </div>
            <p className="text-cs-ghost">
              Review your complete deck before saving. Check validation status and make final adjustments.
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onPreviewDeck}
              className="inline-flex items-center px-4 py-2 border border-cs-border rounded-md shadow-sm bg-cs-surface text-sm font-medium text-cs-ghost hover:bg-cs-panel focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview Deck
            </button>
            
            <button
              onClick={onSaveDeck}
              disabled={!canSave || isSaving}
              className={`inline-flex items-center px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                canSave && !isSaving
                  ? 'bg-cs-blue text-white hover:bg-cs-blue'
                  : 'bg-cs-muted text-white cursor-not-allowed'
              }`}
            >
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Deck'}
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Deck Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Bot Configuration */}
          <div className="bg-cs-panel border border-cs-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-cs-blue" />
                <h3 className="font-semibold text-cs-fg">Bot Configuration</h3>
              </div>
              <button
                onClick={() => onEditPhase('bot')}
                className="p-1 text-cs-blue hover:bg-cs-surface rounded"
              >
                <Edit3 className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-cs-blue-bright">Pilot Level:</span>
                <span className="font-medium text-cs-fg">{deckSummary.pilotLevel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cs-blue-bright">Weapons:</span>
                <span className="font-medium text-cs-fg">{deckSummary.weaponsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cs-blue-bright">Sub-Systems:</span>
                <span className="font-medium text-cs-fg">{deckSummary.subSystemsCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cs-blue-bright">Build Points:</span>
                <span className={`font-medium ${remainingBP < 0 ? 'text-red-600' : remainingBP < 100 ? 'text-yellow-600' : 'text-cs-fg'}`}>
                  {deckSummary.usedBuildPoints}/{deckSummary.totalBuildPoints}
                </span>
              </div>
            </div>
          </div>

          {/* Pilot Deck */}
          <div className="bg-cs-surface border border-green-600 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-green-400" />
                <h3 className="font-semibold text-green-400">Pilot Deck</h3>
              </div>
              <button
                onClick={() => onEditPhase('pilot')}
                className="p-1 text-green-600 hover:bg-green-100 rounded"
              >
                <Edit3 className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-green-700">Cards:</span>
                <span className={`font-medium ${deckSummary.pilotDeckSize === 60 ? 'text-green-900' : 'text-yellow-600'}`}>
                  {deckSummary.pilotDeckSize}/60
                </span>
              </div>
              <div className="w-full bg-green-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    deckSummary.pilotDeckSize === 60 ? 'bg-green-600' : 
                    deckSummary.pilotDeckSize > 60 ? 'bg-red-500' : 'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min(pilotDeckPercentage, 100)}%` }}
                ></div>
              </div>
              
              {/* Skill Rank Summary */}
              <div className="mt-2 pt-2 border-t border-green-300">
                <div className="text-xs text-green-700 mb-1">Skill Ranks:</div>
                <div className="grid grid-cols-5 gap-1">
                  {(['S', 'A', 'B', 'C', 'D'] as const).map(rank => {
                    const rankData = deckSummary.skillRankCounts[rank];
                    const used = rankData?.used || 0;
                    const available = rankData?.available || 0;
                    const isOverLimit = used > available;
                    
                    return (
                      <div key={rank} className="text-center">
                        <div className={`text-xs font-bold ${isOverLimit ? 'text-red-600' : 'text-green-800'}`}>
                          {used}/{available}
                        </div>
                        <div className="text-xs text-green-600">{rank}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Terrain */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <Globe className="h-5 w-5 text-orange-600" />
                <h3 className="font-semibold text-orange-900">Terrain</h3>
              </div>
              <button
                onClick={() => onEditPhase('terrain')}
                className="p-1 text-orange-600 hover:bg-orange-100 rounded"
              >
                <Edit3 className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-orange-700">Selected:</span>
                <span className={`font-medium ${deckSummary.terrain ? 'text-orange-900' : 'text-red-600'}`}>
                  {deckSummary.terrain || 'None'}
                </span>
              </div>
              {deckSummary.terrain ? (
                <div className="flex items-center space-x-2 px-2 py-1 bg-orange-100 rounded">
                  <CheckCircle className="h-3 w-3 text-orange-600" />
                  <span className="text-xs text-orange-800">Required terrain selected</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 px-2 py-1 bg-red-100 rounded">
                  <AlertTriangle className="h-3 w-3 text-red-600" />
                  <span className="text-xs text-red-800">Terrain required</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Build Point Budget Component */}
        <BuildPointBudget
          currentBuildPoints={buildPointData.total}
          maxBuildPoints={deckSummary.totalBuildPoints}
          pilotLevelCost={buildPointData.pilotLevel}
          showBreakdown={true}
        />

        {/* Validation Status */}
        <DeckValidationStatus
          isValid={isValid}
          errors={validation?.errors || []}
          warnings={validation?.warnings || []}
          showDetails={true}
        />

        {/* Copy Limit Display */}
        {copyLimitData && (
          <CopyLimitDisplay
            copyLimits={copyLimitData}
            className="mb-6"
          />
        )}

        {/* Detailed Breakdown */}
        <div className="border border-cs-border rounded-lg">
          <div className="border-b border-cs-border px-4 py-3">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center justify-between w-full text-left"
            >
              <h3 className="text-lg font-semibold text-cs-fg">Detailed Breakdown</h3>
              <div className={`transform transition-transform ${showDetails ? 'rotate-180' : ''}`}>
                <svg className="h-5 w-5 text-cs-dim" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>
          </div>
          
          {showDetails && (
            <div className="p-4 space-y-4">
              {/* Build Point Breakdown */}
              <div>
                <h4 className="font-medium text-cs-fg mb-2">Build Point Usage</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center p-3 bg-cs-panel rounded-lg">
                    <div className="text-2xl font-bold text-cs-blue">
                      {buildPointData?.pilotLevel || 0}
                    </div>
                    <div className="text-cs-blue-bright">Pilot Level</div>
                  </div>
                  <div className="text-center p-3 bg-cs-surface rounded-lg">
                    <div className="text-2xl font-bold text-green-400">
                      {buildPointData?.weapons || 0}
                    </div>
                    <div className="text-green-400">Weapons</div>
                  </div>
                  <div className="text-center p-3 bg-cs-surface rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {buildPointData?.subSystems || 0}
                    </div>
                    <div className="text-cs-ghost">Sub-Systems</div>
                  </div>
                  <div className="text-center p-3 bg-cs-surface rounded-lg">
                    <div className={`text-2xl font-bold ${remainingBP >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {remainingBP}
                    </div>
                    <div className="text-cs-fg">Remaining</div>
                  </div>
                </div>
              </div>

              {/* Skill Rank Details */}
              <div>
                <h4 className="font-medium text-cs-fg mb-2">Skill Rank Usage</h4>
                <div className="grid grid-cols-5 gap-3">
                  {(['S', 'A', 'B', 'C', 'D'] as const).map(rank => {
                    const rankData = deckSummary.skillRankCounts[rank];
                    const used = rankData?.used || 0;
                    const available = rankData?.available || 0;
                    const percentage = available > 0 ? (used / available) * 100 : 0;
                    const isOverLimit = used > available;
                    
                    return (
                      <div key={rank} className="text-center p-3 bg-cs-panel rounded-lg">
                        <div className={`text-xl font-bold ${
                          rank === 'S' ? 'text-purple-600' :
                          rank === 'A' ? 'text-red-600' :
                          rank === 'B' ? 'text-orange-600' :
                          rank === 'C' ? 'text-yellow-600' :
                          'text-cs-ghost'
                        }`}>
                          {rank}
                        </div>
                        <div className={`text-sm font-medium ${isOverLimit ? 'text-red-600' : 'text-cs-fg'}`}>
                          {used}/{available}
                        </div>
                        <div className="w-full bg-cs-raised rounded-full h-1 mt-1">
                          <div 
                            className={`h-1 rounded-full ${
                              isOverLimit ? 'bg-red-500' : 
                              percentage > 80 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Summary */}
        <div className={`rounded-lg p-4 ${
          canSave 
            ? 'bg-green-50 border border-green-200' 
            : hasErrors
            ? 'bg-red-50 border border-red-200'
            : 'bg-yellow-50 border border-yellow-200'
        }`}>
          <div className="flex items-start space-x-3">
            {canSave ? (
              <CheckCircle className="h-6 w-6 text-green-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-red-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <h4 className={`font-medium ${
                canSave ? 'text-green-900' : hasErrors ? 'text-red-900' : 'text-yellow-900'
              }`}>
                {canSave ? 'Deck Ready to Save' : hasErrors ? 'Deck Has Errors' : 'Deck Has Warnings'}
              </h4>
              <p className={`text-sm mt-1 ${
                canSave ? 'text-green-800' : hasErrors ? 'text-red-800' : 'text-yellow-800'
              }`}>
                {canSave 
                  ? 'Your deck passes all validation requirements and is ready to be saved.'
                  : hasErrors 
                  ? 'Your deck has validation errors that must be resolved before saving. Check the validation status above.'
                  : 'Your deck has warnings but can still be saved. Consider reviewing the issues noted above.'
                }
              </p>
              {!canSave && (
                <div className="mt-2 text-xs opacity-75">
                  Use the edit buttons above to make changes to different sections of your deck.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeckSummaryPhase;