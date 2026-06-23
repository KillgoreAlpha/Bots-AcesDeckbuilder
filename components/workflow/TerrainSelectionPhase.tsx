import React from 'react';
import { TerrainSelector } from '../ui/TerrainSelector';
import { DeckValidationStatus } from '../ui/DeckValidationStatus';

// Simple SVG icons
const Globe = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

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

interface TerrainCard {
  id: number;
  cardNumber: string;
  cardName: string;
  terrainType: string;
  rules?: string;
  description?: string;
  imageUrl?: string;
}

interface TerrainSelectionPhaseProps {
  terrains: TerrainCard[];
  selectedTerrain: TerrainCard | null;
  onTerrainSelect: (terrain: TerrainCard | null) => void;
  validation?: any;
  className?: string;
}

export const TerrainSelectionPhase: React.FC<TerrainSelectionPhaseProps> = ({
  terrains,
  selectedTerrain,
  onTerrainSelect,
  validation,
  className = ""
}) => {
  const isComplete = !!selectedTerrain;
  const hasValidationErrors = validation && (validation.errors?.length > 0 || validation.warnings?.length > 0);

  return (
    <div className={`bg-cs-surface rounded-lg border border-cs-border ${className}`}>
      {/* Header */}
      <div className="border-b border-cs-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Globe className="h-8 w-8 text-cs-blue" />
              <h2 className="text-2xl font-bold text-cs-fg">Terrain Selection</h2>
              {isComplete && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-800 rounded-full">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Complete</span>
                </div>
              )}
              {!isComplete && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">Required</span>
                </div>
              )}
            </div>
            <p className="text-cs-ghost">
              Choose exactly one Terrain card for your deck. This affects movement and battlefield conditions.
            </p>
          </div>
          
          <div className="text-center">
            <div className={`text-2xl font-bold ${isComplete ? 'text-green-600' : 'text-cs-dim'}`}>
              {isComplete ? '1' : '0'}/1
            </div>
            <div className="text-sm text-cs-ghost">Terrain Selected</div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Validation Status */}
        {validation && (
          <DeckValidationStatus
            isValid={validation.isValid || false}
            errors={validation.errors || []}
            warnings={validation.warnings || []}
            showDetails={true}
          />
        )}

        {/* Selected Terrain Display */}
        {selectedTerrain && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="shrink-0">
                  <div className="w-16 h-16 bg-green-600 rounded-lg flex items-center justify-center">
                    <Globe className="h-8 w-8 text-white" />
                  </div>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-cs-fg">{selectedTerrain.cardName}</h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-cs-surface text-cs-blue-bright">
                      {selectedTerrain.cardNumber}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-cs-surface text-green-400">
                      {selectedTerrain.terrainType}
                    </span>
                  </div>
                  
                  {selectedTerrain.rules && (
                    <div className="mb-3">
                      <h4 className="font-medium text-cs-fg mb-1">Special Rules:</h4>
                      <p className="text-cs-ghost text-sm">{selectedTerrain.rules}</p>
                    </div>
                  )}
                  
                  {selectedTerrain.description && (
                    <div>
                      <h4 className="font-medium text-cs-fg mb-1">Description:</h4>
                      <p className="text-cs-ghost text-sm">{selectedTerrain.description}</p>
                    </div>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => onTerrainSelect(selectedTerrain)}
                className="ml-4 px-4 py-2 text-sm font-medium text-green-700 bg-green-100 border border-green-300 rounded-md hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                Change Selection
              </button>
            </div>
          </div>
        )}

        {/* Terrain Selection Interface */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-cs-fg">
              {isComplete ? 'Available Terrain Cards' : 'Select Your Terrain'}
            </h3>
            <span className="text-sm text-cs-ghost">
              {terrains.length} terrain{terrains.length !== 1 ? 's' : ''} available
            </span>
          </div>
          
          <TerrainSelector
            selectedTerrainId={selectedTerrain?.id || null}
            onTerrainSelect={(terrainId) => {
              const terrain = terrains.find(t => t.id === terrainId);
              onTerrainSelect(terrain || null);
            }}
            disabled={false}
          />
        </div>

        {/* Phase Instructions */}
        <div className="bg-cs-panel border border-cs-border rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="shrink-0">
              <div className="w-8 h-8 bg-cs-blue rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">!</span>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-cs-fg mb-2">Terrain Selection Guidelines</h4>
              <ul className="text-sm text-cs-ghost space-y-1">
                <li>• Each deck requires exactly one Terrain card</li>
                <li>• Terrain affects movement speed, cover, and special battlefield conditions</li>
                <li>• Some Bots and weapons perform better on specific terrain types</li>
                <li>• Consider your Bot&apos;s mobility and weapon range when choosing terrain</li>
                <li>• Terrain effects apply to both you and your opponent</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Terrain Type Summary */}
        {terrains.length > 0 && (
          <div className="bg-cs-panel border border-cs-border rounded-lg p-4">
            <h4 className="font-medium text-cs-fg mb-3">Terrain Types Available</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from(new Set(terrains.map(t => t.terrainType))).map(terrainType => {
                const count = terrains.filter(t => t.terrainType === terrainType).length;
                const isSelected = selectedTerrain?.terrainType === terrainType;
                
                return (
                  <div 
                    key={terrainType}
                    className={`p-3 rounded-lg border text-center ${
                      isSelected 
                        ? 'bg-green-100 border-green-300 text-green-800' 
                        : 'bg-cs-surface border-cs-border text-cs-ghost'
                    }`}
                  >
                    <div className="font-medium">{terrainType}</div>
                    <div className="text-sm opacity-75">{count} option{count !== 1 ? 's' : ''}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Completion Status */}
        <div className={`rounded-lg p-4 ${
          isComplete 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-yellow-50 border border-yellow-200'
        }`}>
          <div className="flex items-center space-x-3">
            {isComplete ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            )}
            <div>
              <h4 className={`font-medium ${
                isComplete ? 'text-green-900' : 'text-yellow-900'
              }`}>
                {isComplete ? 'Terrain Selection Complete' : 'Terrain Selection Required'}
              </h4>
              <p className={`text-sm ${
                isComplete ? 'text-green-800' : 'text-yellow-800'
              }`}>
                {isComplete 
                  ? `You have selected ${selectedTerrain?.cardName} (${selectedTerrain?.terrainType}). Your deck meets the terrain requirement.`
                  : 'You must select exactly one Terrain card to complete your deck. This is a mandatory requirement.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TerrainSelectionPhase;