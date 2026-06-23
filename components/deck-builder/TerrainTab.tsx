// components/deck-builder/TerrainTab.tsx
import React from 'react';
import { TerrainSelector } from '../ui/TerrainSelector';

interface TerrainTabProps {
  selectedTerrainId: number | null;
  setSelectedTerrainId: (id: number | null) => void;
}

export function TerrainTab({ selectedTerrainId, setSelectedTerrainId }: TerrainTabProps) {
  return (
    <div className="max-w-lg mx-auto">
      <TerrainSelector selectedTerrainId={selectedTerrainId} onTerrainSelect={setSelectedTerrainId} />
    </div>
  );
}
