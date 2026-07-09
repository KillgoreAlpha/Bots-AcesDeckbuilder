// components/deck-builder/SubunitTab.tsx
import React, { useState, useMemo } from 'react';
import { SupportUnitSlotState, WeaponSystem } from '../../interfaces/app.interface';
import { IWeapon, ISubSystem } from '../../interfaces/app.interface';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import { getEligibleCards, isSystemEligibleForSlot } from '../../lib/supportUnitConstraints';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string; bpOverride?: number };

interface SubunitTabProps {
  supportUnitSlots: SupportUnitSlotState[];
  deckCards: DeckCard[];
  weaponSystems: WeaponSystem[];
  onAddLoadoutCard: (cardNumber: string, slotIndex: number, cardType: 'weapon' | 'sub_system', cardId: number, card: IWeapon | ISubSystem) => void;
  onRemoveLoadoutCard: (cardNumber: string, slotIndex: number, cardType: 'weapon' | 'sub_system', cardId: number) => void;
  onAddSystemToLoadout: (cardNumber: string, slotIndex: number, systemId: string) => void;
  onRemoveSystemFromLoadout: (cardNumber: string, slotIndex: number, systemId: string) => void;
}

export function SubunitTab({ supportUnitSlots, deckCards, weaponSystems, onAddLoadoutCard, onRemoveLoadoutCard, onAddSystemToLoadout, onRemoveSystemFromLoadout }: SubunitTabProps) {
  const [selectedSlotKey, setSelectedSlotKey] = useState<string | null>(
    supportUnitSlots.length > 0 ? `${supportUnitSlots[0].cardNumber}-${supportUnitSlots[0].slotIndex}` : null
  );

  const getSlotKey = (slot: SupportUnitSlotState) => `${slot.cardNumber}-${slot.slotIndex}`;

  // O(1) lookups instead of re-scanning deckCards/weaponSystems per slot per render.
  const weaponById = useMemo(() => {
    const m = new Map<number, DeckCard>();
    for (const dc of deckCards) if (dc.cardType === 'weapon') m.set(dc.cardId, dc);
    return m;
  }, [deckCards]);

  const subSystemByCardNumber = useMemo(() => {
    const m = new Map<string, DeckCard>();
    for (const dc of deckCards) if (dc.cardType === 'sub_system') m.set(dc.cardNumber, dc);
    return m;
  }, [deckCards]);

  const weaponSystemById = useMemo(() => {
    const m = new Map<string, WeaponSystem>();
    for (const s of weaponSystems) m.set(s.id, s);
    return m;
  }, [weaponSystems]);

  const getUnitName = (slot: SupportUnitSlotState) => {
    const suDeckCard = subSystemByCardNumber.get(slot.cardNumber);
    return suDeckCard ? (suDeckCard.card as any).cardName : slot.cardNumber;
  };

  const selectedSlot = supportUnitSlots.find(s => getSlotKey(s) === selectedSlotKey) ?? null;

  // All weapon IDs that are part of any system assigned to any slot
  const assignedSystemWeaponIds = useMemo(() => {
    const ids = new Set<number>();
    for (const slot of supportUnitSlots) {
      for (const sysId of slot.systemAssignments ?? []) {
        const sys = weaponSystemById.get(sysId);
        if (sys) {
          ids.add(sys.primaryWeaponId);
          sys.subWeaponIds.forEach(id => ids.add(id));
        }
      }
    }
    return ids;
  }, [supportUnitSlots, weaponSystemById]);

  const getSlotBP = (slot: SupportUnitSlotState) => {
    const individualBP = slot.loadout.reduce((s, lc) => {
      const cost = (lc.card as any).buildPoint ?? (lc.card as any).cost ?? 0;
      return s + cost * lc.quantity;
    }, 0);
    const systemBP = (slot.systemAssignments ?? []).reduce((s, sysId) => {
      const sys = weaponSystemById.get(sysId);
      if (!sys) return s;
      const allIds = [sys.primaryWeaponId, ...sys.subWeaponIds];
      return s + allIds.reduce((sum, id) => {
        const dc = weaponById.get(id);
        return sum + (dc?.bpOverride ?? (dc?.card as any)?.buildPoint ?? 0);
      }, 0);
    }, 0);
    return individualBP + systemBP;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Column 1 - Support unit list */}
      <div className="bg-cs-panel p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Support Units</h2>
        {supportUnitSlots.length === 0 ? (
          <p className="text-cs-dim">No support units in deck</p>
        ) : (
          <div className="space-y-2">
            {supportUnitSlots.map(slot => {
              const key = getSlotKey(slot);
              const name = getUnitName(slot);
              const slotBP = getSlotBP(slot);
              const cardCount = slot.loadout.length + (slot.systemAssignments?.length ?? 0);
              return (
                <button
                  key={key}
                  onClick={() => setSelectedSlotKey(key)}
                  className={`w-full text-left p-3 rounded border transition-colors ${selectedSlotKey === key ? 'border-primary bg-primary/5' : 'border-cs-border hover:bg-cs-panel'}`}
                >
                  <div className="font-semibold">{name} #{slot.slotIndex + 1}</div>
                  <div className="text-sm text-cs-dim">{cardCount} item{cardCount !== 1 ? 's' : ''} • {slotBP} BP</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Column 2 - Loadout assignment panel */}
      <div className="bg-cs-panel p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Loadout</h2>
        {!selectedSlot ? (
          <p className="text-cs-dim">Select a support unit to manage its loadout.</p>
        ) : (() => {
          const suName = getUnitName(selectedSlot);
          const { weapons: allEligibleWeapons, subSystems: eligibleSubSystems } = getEligibleCards(selectedSlot, suName, deckCards, supportUnitSlots);
          // Exclude weapons that are part of any assigned system
          const eligibleWeapons = allEligibleWeapons.filter(w => !assignedSystemWeaponIds.has(w.id));
          const slotBP = getSlotBP(selectedSlot);

          // Systems eligible to add: not assigned anywhere, no weapons individually assigned anywhere, passes slot constraints
          const allIndividuallyAssignedWeaponIds = new Set(
            supportUnitSlots.flatMap(s => s.loadout.filter(lc => lc.cardType === 'weapon').map(lc => lc.cardId))
          );
          const assignedSystemIds = new Set(
            supportUnitSlots.flatMap(s => s.systemAssignments ?? [])
          );
          const eligibleSystems = weaponSystems.filter(sys => {
            if (assignedSystemIds.has(sys.id)) return false;
            const allIds = [sys.primaryWeaponId, ...sys.subWeaponIds];
            if (allIds.some(id => allIndividuallyAssignedWeaponIds.has(id))) return false;
            return isSystemEligibleForSlot(sys, suName, deckCards);
          });

          const assignedSystems = (selectedSlot.systemAssignments ?? [])
            .map(sysId => weaponSystemById.get(sysId))
            .filter((s): s is WeaponSystem => s !== undefined);

          const isEmpty = selectedSlot.loadout.length === 0 && assignedSystems.length === 0;

          return (
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="font-semibold">{suName} #{selectedSlot.slotIndex + 1}</span>
                <span className="text-sm text-cs-dim">{slotBP} BP</span>
              </div>

              {/* Assigned weapon systems */}
              {assignedSystems.map(sys => {
                const allIds = [sys.primaryWeaponId, ...sys.subWeaponIds];
                const sysBP = allIds.reduce((s, id) => {
                  const dc = weaponById.get(id);
                  return s + (dc?.bpOverride ?? (dc?.card as any)?.buildPoint ?? 0);
                }, 0);
                return (
                  <div key={sys.id} className="border border-cs-border rounded p-2 mb-1 bg-cs-surface">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${sys.type === 'compound' ? 'bg-cs-surface text-cs-blue-bright' : 'bg-cs-surface text-primary'}`}>
                          {sys.type}
                        </span>
                        <span className="text-sm font-medium">{sys.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-cs-dim">{sysBP} BP</span>
                        <button onClick={() => onRemoveSystemFromLoadout(selectedSlot.cardNumber, selectedSlot.slotIndex, sys.id)} className="text-red-500 hover:text-red-700 text-xs font-bold">×</button>
                      </div>
                    </div>
                    {allIds.map(id => {
                      const dc = weaponById.get(id);
                      const name = (dc?.card as any)?.cardName ?? `#${id}`;
                      const cost = dc?.bpOverride ?? (dc?.card as any)?.buildPoint ?? 0;
                      const isPrimary = sys.type === 'compound' && id === sys.primaryWeaponId;
                      return (
                        <div key={id} className="text-xs text-cs-ghost pl-2 border-l-2 border-cs-border ml-1">
                          {isPrimary ? '★ ' : '↳ '}{name} — {cost} BP
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {/* Individual loadout cards */}
              {selectedSlot.loadout.map(lc => {
                const lcCost = (lc.card as any).buildPoint ?? (lc.card as any).cost ?? 0;
                return (
                  <div key={`${lc.cardType}-${lc.cardId}`} className="flex items-center justify-between text-sm py-1 border-b last:border-b-0">
                    <span>{(lc.card as any).cardName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-cs-dim">{lcCost} BP</span>
                      <button onClick={() => onRemoveLoadoutCard(selectedSlot.cardNumber, selectedSlot.slotIndex, lc.cardType, lc.cardId)} className="text-red-500 hover:text-red-700 text-xs font-bold">×</button>
                    </div>
                  </div>
                );
              })}

              {isEmpty && eligibleWeapons.length === 0 && eligibleSubSystems.length === 0 && eligibleSystems.length === 0 && (
                <p className="text-xs text-cs-dim mt-1">No eligible cards or systems from main deck</p>
              )}

              {eligibleSystems.length > 0 && (
                <select value="" onChange={e => {
                  if (e.target.value) onAddSystemToLoadout(selectedSlot.cardNumber, selectedSlot.slotIndex, e.target.value);
                }} className="w-full mt-2 border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg">
                  <option value="">+ Add weapon system</option>
                  {eligibleSystems.map(sys => {
                    const allIds = [sys.primaryWeaponId, ...sys.subWeaponIds];
                    const sysBP = allIds.reduce((s, id) => {
                      const dc = weaponById.get(id);
                      return s + (dc?.bpOverride ?? (dc?.card as any)?.buildPoint ?? 0);
                    }, 0);
                    return <option key={sys.id} value={sys.id}>{sys.name} [{sys.type}] ({sysBP} BP)</option>;
                  })}
                </select>
              )}
              {eligibleWeapons.length > 0 && (
                <select value="" onChange={e => {
                  const selected = eligibleWeapons.find(w => String(w.id) === e.target.value);
                  if (selected) onAddLoadoutCard(selectedSlot.cardNumber, selectedSlot.slotIndex, 'weapon', selected.id, selected);
                }} className="w-full mt-2 border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg">
                  <option value="">+ Add weapon</option>
                  {eligibleWeapons.map(w => <option key={w.id} value={w.id}>{w.cardName} ({w.buildPoint ?? 0} BP)</option>)}
                </select>
              )}
              {eligibleSubSystems.length > 0 && (
                <select value="" onChange={e => {
                  const selected = eligibleSubSystems.find(ss => String(ss.id) === e.target.value);
                  if (selected) onAddLoadoutCard(selectedSlot.cardNumber, selectedSlot.slotIndex, 'sub_system', selected.id, selected);
                }} className="w-full mt-2 border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg">
                  <option value="">+ Add sub-system</option>
                  {eligibleSubSystems.map(ss => <option key={ss.id} value={ss.id}>{ss.cardName} ({ss.cost ?? 0} BP)</option>)}
                </select>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
