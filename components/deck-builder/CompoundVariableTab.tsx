// components/deck-builder/CompoundVariableTab.tsx
import React, { useMemo, useState } from 'react';
import { WeaponSystem, SupportUnitSlotState } from '../../interfaces/app.interface';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import { WeaponSystemWizard } from './WeaponSystemWizard';
import { effectiveSystemBP, getSystemCardNumber } from '../../lib/weaponSystemBP';
import { useCardTooltip } from '../ui/CardTooltip';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string };

interface CompoundVariableTabProps {
  deckCards: DeckCard[];
  weaponSystems: WeaponSystem[];
  supportUnitSlots: SupportUnitSlotState[];
  onSystemConfirm: (payload: { system: WeaponSystem; bpOverrides: Record<number, number> }) => void;
  onSystemDisband: (systemId: string) => void;
}

export function CompoundVariableTab({ deckCards, weaponSystems, supportUnitSlots, onSystemConfirm, onSystemDisband }: CompoundVariableTabProps) {
  const [showWizard, setShowWizard] = useState(false);
  const [editingSystem, setEditingSystem] = useState<WeaponSystem | null>(null);
  const { showTooltip, hideTooltip } = useCardTooltip();

  // O(1) weapon lookups instead of re-scanning deckCards per weapon id per system per render.
  const weaponById = useMemo(() => {
    const m = new Map<number, DeckCard>();
    for (const dc of deckCards) if (dc.cardType === 'weapon') m.set(dc.cardId, dc);
    return m;
  }, [deckCards]);

  const weaponSystemById = useMemo(() => {
    const m = new Map<string, WeaponSystem>();
    for (const s of weaponSystems) m.set(s.id, s);
    return m;
  }, [weaponSystems]);

  // Compound system IDs that are nested inside a variable system — their disband button is disabled
  const nestedCompoundIds = new Set(
    weaponSystems
      .filter(s => s.type === 'variable')
      .flatMap(s => s.nestedCompoundIds ?? [])
  );

  const handleConfirm = (payload: { system: WeaponSystem; bpOverrides: Record<number, number> }) => {
    onSystemConfirm(payload);
    setShowWizard(false);
    setEditingSystem(null);
  };

  const handleEdit = (system: WeaponSystem) => {
    setEditingSystem(system);
    setShowWizard(true);
  };

  const handleNewSystem = () => {
    setEditingSystem(null);
    setShowWizard(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Column 1 - Systems list */}
      <div className="bg-cs-panel p-6 rounded-lg shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Weapon Systems</h2>
          <button onClick={handleNewSystem} className="bg-primary text-white px-3 py-1.5 rounded text-sm hover:opacity-80">
            + New System
          </button>
        </div>
        {weaponSystems.length === 0 ? (
          <p className="text-cs-dim">No weapon systems defined. Click &quot;New System&quot; to create one.</p>
        ) : (
          <div className="space-y-4">
            {weaponSystems.map(system => {
              const nestedCompounds = (system.nestedCompoundIds ?? [])
                .map(cid => weaponSystemById.get(cid))
                .filter(Boolean) as WeaponSystem[];
              const nestedWeaponIdSet = new Set(
                nestedCompounds.flatMap(c => [c.primaryWeaponId, ...(c.subWeaponIds ?? [])])
              );
              // Standalone = direct weapons not owned by a nested compound
              const standaloneIds = [system.primaryWeaponId, ...(system.subWeaponIds ?? [])]
                .filter(id => !nestedWeaponIdSet.has(id));
              const standaloneWeapons = standaloneIds.map(id => {
                const dc = weaponById.get(id);
                return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0, name: dc?.card.cardName ?? `#${id}` };
              });
              const effectiveBP = effectiveSystemBP(system, standaloneWeapons);
              // Compute card number for tooltip (use all weapons' durabilities)
              const allSystemWeaponIds = [system.primaryWeaponId, ...(system.subWeaponIds ?? [])];
              const allDurabilities = allSystemWeaponIds.map(id => {
                const dc = weaponById.get(id);
                return (dc?.card as any)?.durability ?? 0;
              });
              const systemCardNumber = getSystemCardNumber(system.type, allDurabilities);
              const isNested = nestedCompoundIds.has(system.id);
              return (
                <div key={system.id} className="border rounded p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span
                        className="font-bold cursor-default"
                        onMouseEnter={() => showTooltip({ cardNumber: systemCardNumber, cardType: 'extra', cardName: system.name })}
                        onMouseLeave={hideTooltip}
                      >{system.name}</span>
                      <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded ${system.type === 'compound' ? 'bg-cs-surface text-cs-blue-bright' : 'bg-cs-surface text-primary'}`}>
                        {system.type}
                      </span>
                      {isNested && (
                        <span className="ml-2 text-xs text-purple-600 font-medium">(nested in variable)</span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-cs-ghost">{effectiveBP} BP</span>
                  </div>
                  {/* Nested compound system slots */}
                  {nestedCompounds.map(cs => (
                    <div key={cs.id} className="text-sm text-cs-ghost mb-1 pl-2 border-l-2 border-cs-border">
                      <span className="font-medium text-cs-blue-bright">[{cs.name}]</span>
                      {[cs.primaryWeaponId, ...(cs.subWeaponIds ?? [])].map((id, idx) => {
                        const dc = weaponById.get(id);
                        return <div key={`${id}-${idx}`} className="ml-2">• {dc?.card.cardName ?? `#${id}`}</div>;
                      })}
                    </div>
                  ))}
                  {/* Standalone weapons */}
                  {standaloneWeapons.map((w, idx) => (
                    <div key={`${w.id}-${idx}`} className="text-sm text-cs-ghost">• {w.name}</div>
                  ))}
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => handleEdit(system)} className="text-sm text-cs-blue hover:underline">Edit</button>
                    <button
                      onClick={() => !isNested && onSystemDisband(system.id)}
                      disabled={isNested}
                      title={isNested ? 'Disband the variable system first' : undefined}
                      className={`text-sm ${isNested ? 'text-cs-ghost cursor-not-allowed' : 'text-red-600 hover:underline'}`}
                    >Disband</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Column 2 - Wizard or empty state */}
      <div>
        {showWizard ? (
          <WeaponSystemWizard
            deckCards={deckCards}
            existingSystems={weaponSystems}
            supportUnitSlots={supportUnitSlots}
            editingSystem={editingSystem}
            onConfirm={handleConfirm}
            onCancel={() => { setShowWizard(false); setEditingSystem(null); }}
          />
        ) : (
          <div className="bg-cs-panel p-6 rounded-lg shadow flex items-center justify-center h-64 text-cs-dim">
            <p>Click &quot;New System&quot; or edit an existing system to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
