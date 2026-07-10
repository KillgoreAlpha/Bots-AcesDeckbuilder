import { FunctionComponent, useState, useEffect } from 'react';
import Image from 'next/image';
import { getCardImagePath } from '../../lib/cardImages';

interface ITerrainCard {
  id: number;
  cardNumber: string;
  cardName: string;
  tileAllotment: number | null;
  effect: string | null;
  imagePath: string | null;
}

interface ITerrainSelectorProps {
  selectedTerrainId: number | null;
  onTerrainSelect: (terrainId: number | null) => void;
  disabled?: boolean;
}

export const TerrainSelector: FunctionComponent<ITerrainSelectorProps> = ({
  selectedTerrainId,
  onTerrainSelect,
  disabled = false,
}) => {
  const [terrainCards, setTerrainCards] = useState<ITerrainCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchTerrainCards = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/cards?type=terrain');

        // Handle case where fetch returns undefined (test environment)
        if (!response) {
          throw new Error('No response from server');
        }

        if (!response.ok) {
          throw new Error('Failed to fetch terrain cards');
        }

        const data = await response.json();
        const rawCards = data.cards || [];
        // API returns wrapped { cardType, card } objects — extract the card
        const terrainList = rawCards.map((item: any) => item.card || item);
        if (cancelled) return;
        setTerrainCards(terrainList);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load terrain cards');
        // Only log errors in non-test environments
        if (process.env.NODE_ENV !== 'test') {
          console.error('Error fetching terrain cards:', err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchTerrainCards();
    return () => { cancelled = true; };
  }, []);

  const selectedTerrain = terrainCards.find(t => t.id === selectedTerrainId);

  if (loading) {
    return (
      <div className="bg-cs-surface p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-bold mb-3">Terrain Card</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-3 text-cs-ghost">Loading terrain cards...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-cs-surface p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-bold mb-3">Terrain Card</h3>
        <div className="bg-red-950/40 border border-red-800 rounded p-4 text-center">
          <p className="text-red-400 font-medium">⚠️ {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-sm text-primary hover:underline"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cs-surface p-4 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold">Terrain Card</h3>
        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-medium">
          Required: Exactly 1
        </span>
      </div>

      {/* Selected Terrain Display */}
      {selectedTerrain ? (
        <div className="mb-4 p-3 bg-cs-panel rounded-lg border-2 border-green-500">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="font-bold text-green-700">✓ Selected</div>
              <div className="text-sm text-cs-ghost">{selectedTerrain.cardNumber}</div>
            </div>
            <button
              onClick={() => onTerrainSelect(null)}
              disabled={disabled}
              className="text-red-600 hover:text-red-800 font-medium text-sm disabled:text-cs-dim disabled:cursor-not-allowed"
            >
              Remove
            </button>
          </div>
          <div className="font-medium text-cs-fg">{selectedTerrain.cardName}</div>
          {selectedTerrain.tileAllotment !== null && (
            <div className="text-sm text-cs-ghost mt-1">
              Tiles: {selectedTerrain.tileAllotment}
            </div>
          )}
        </div>
      ) : (
        <div className="mb-4 p-3 bg-cs-surface rounded-lg border-2 border-yellow-600">
          <div className="flex items-center">
            <span className="text-2xl mr-2">⚠️</span>
            <div>
              <div className="font-bold text-yellow-400">No Terrain Selected</div>
              <div className="text-sm text-yellow-500">Choose a terrain card below</div>
            </div>
          </div>
        </div>
      )}

      {/* Terrain Card Selection — only shown when no terrain is selected */}
      {!selectedTerrainId && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-cs-ghost mb-2">
            Available Terrain Cards ({terrainCards.length})
          </label>

          {terrainCards.length === 0 ? (
            <div className="text-center py-8 text-cs-dim">
              <p>No terrain cards available</p>
              <p className="text-sm mt-1">Please create terrain cards first</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto">
              {terrainCards.map((terrain) => {
                const imagePath = terrain.imagePath || getCardImagePath(terrain.cardNumber, 'png');

                return (
                  <button
                    key={terrain.id}
                    onClick={() => onTerrainSelect(terrain.id)}
                    disabled={disabled}
                    className="p-3 rounded-lg border-2 border-cs-border hover:border-yellow-400 hover:bg-cs-surface transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0 bg-cs-surface rounded overflow-hidden" style={{ width: '112px', height: '80px' }}>
                        <div style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          width: '80px',
                          height: '112px',
                          transform: 'translate(-50%, -50%) rotate(90deg)',
                          transformOrigin: 'center',
                        }}>
                          <Image
                            src={imagePath}
                            alt={terrain.cardName}
                            fill
                            style={{ objectFit: "cover" }}
                            unoptimized
                          />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-cs-fg truncate">{terrain.cardName}</div>
                        <div className="text-sm text-cs-ghost">{terrain.cardNumber}</div>
                        {terrain.tileAllotment !== null && (
                          <div className="text-sm text-cs-dim mt-1">
                            Tile Allotment: {terrain.tileAllotment}
                          </div>
                        )}
                        {terrain.effect && (
                          <div className="text-xs text-cs-dim mt-1 line-clamp-2">
                            {terrain.effect}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <div className="mt-4 p-3 bg-cs-panel border border-cs-border rounded text-sm">
        <p className="text-cs-fg">
          <strong>Rule:</strong> Every deck must contain exactly 1 terrain card. 
          The terrain determines the battlefield layout and special effects.
        </p>
      </div>
    </div>
  );
};
