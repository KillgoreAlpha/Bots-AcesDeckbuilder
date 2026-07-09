// components/deck-builder/WeaponSystemWizard.tsx
import React, { useState, useMemo } from 'react';
import { WeaponSystem, SupportUnitSlotState } from '../../interfaces/app.interface';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import { compoundSubWeaponCost, variableSubWeaponDiscount, effectiveSystemBP } from '../../lib/weaponSystemBP';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string };

interface WizardConfirmPayload {
  system: WeaponSystem;
  bpOverrides: Record<number, number>;
}

interface WeaponSystemWizardProps {
  deckCards: DeckCard[];
  existingSystems: WeaponSystem[];
  supportUnitSlots?: SupportUnitSlotState[];
  editingSystem?: WeaponSystem | null;
  onConfirm: (payload: WizardConfirmPayload) => void;
  onCancel: () => void;
}

type WizardStep = 1 | 2 | 3;

export function WeaponSystemWizard({ deckCards, existingSystems, supportUnitSlots = [], editingSystem, onConfirm, onCancel }: WeaponSystemWizardProps) {
  const [step, setStep] = useState<WizardStep>(1);
  const [systemType, setSystemType] = useState<'compound' | 'variable'>(editingSystem?.type ?? 'compound');
  const [systemName, setSystemName] = useState(editingSystem?.name ?? '');
  const [primaryWeaponId, setPrimaryWeaponId] = useState<number | null>(editingSystem?.primaryWeaponId ?? null);
  const [selectedSubIds, setSelectedSubIds] = useState<number[]>(() => {
    if (!editingSystem || editingSystem.type !== 'variable') {
      return editingSystem?.subWeaponIds ?? [];
    }
    // For variable systems, primaryWeaponId stores the first standalone weapon.
    // Check if it's actually a standalone (not a fallback from a nested compound).
    const nestedCompoundWeaponIds = new Set<number>(
      (editingSystem.nestedCompoundIds ?? []).flatMap(cid => {
        const cs = existingSystems.find(s => s.id === cid);
        return cs ? [cs.primaryWeaponId, ...(cs.subWeaponIds ?? [])] : [];
      })
    );
    const subIds = [...(editingSystem.subWeaponIds ?? [])];
    if (editingSystem.primaryWeaponId !== 0 && !nestedCompoundWeaponIds.has(editingSystem.primaryWeaponId)) {
      subIds.unshift(editingSystem.primaryWeaponId);
    }
    return subIds;
  });
  const [selectedCompoundIds, setSelectedCompoundIds] = useState<string[]>(editingSystem?.nestedCompoundIds ?? []);

  // O(1) system lookups instead of re-scanning existingSystems per weapon id per render.
  const existingSystemById = useMemo(() => {
    const m = new Map<string, WeaponSystem>();
    for (const s of existingSystems) m.set(s.id, s);
    return m;
  }, [existingSystems]);

  // Weapons assigned to any support unit loadout
  const subunitWeaponIds = useMemo(() => new Set(
    supportUnitSlots.flatMap(slot =>
      slot.loadout.filter(lc => lc.cardType === 'weapon').map(lc => lc.cardId)
    )
  ), [supportUnitSlots]);

  // Count copies of each weapon used by other systems (binary set becomes a frequency map so
  // weapons with multiple copies can still contribute free copies to new systems)
  const usedCopiesMap = useMemo(() => {
    const m = new Map<number, number>();
    for (const s of existingSystems.filter(s => s.id !== editingSystem?.id)) {
      const direct = [s.primaryWeaponId, ...(s.subWeaponIds ?? [])];
      const nested = (s.nestedCompoundIds ?? []).flatMap(cid => {
        const cs = existingSystemById.get(cid);
        return cs ? [cs.primaryWeaponId, ...(cs.subWeaponIds ?? [])] : [];
      });
      for (const id of [...direct, ...nested]) {
        if (id != null) m.set(id, (m.get(id) ?? 0) + 1);
      }
    }
    return m;
  }, [existingSystems, editingSystem?.id, existingSystemById]);

  // Available weapons: include those with at least one free copy, adjusted quantity = free copies
  const availableWeapons = useMemo(() => deckCards
    .filter(dc => dc.cardType === 'weapon' && !subunitWeaponIds.has(dc.cardId))
    .flatMap(dc => {
      const freeQty = (dc.quantity ?? 1) - (usedCopiesMap.get(dc.cardId) ?? 0);
      return freeQty > 0 ? [{ ...dc, quantity: freeQty }] : [];
    }), [deckCards, subunitWeaponIds, usedCopiesMap]);

  const availableWeaponById = useMemo(() => {
    const m = new Map<number, DeckCard>();
    for (const w of availableWeapons) m.set(w.cardId, w);
    return m;
  }, [availableWeapons]);

  // All deck weapon cards (for compound system BP lookups)
  const allWeaponDeckCards = useMemo(() => deckCards.filter(dc => dc.cardType === 'weapon'), [deckCards]);

  const weaponDeckCardById = useMemo(() => {
    const m = new Map<number, DeckCard>();
    for (const dc of allWeaponDeckCards) m.set(dc.cardId, dc);
    return m;
  }, [allWeaponDeckCards]);

  const primaryWeapon = (primaryWeaponId !== null ? availableWeaponById.get(primaryWeaponId) : undefined) ?? null;
  const primaryBase = primaryWeapon ? ((primaryWeapon.card as any).buildPoint ?? 0) : Infinity;

  // Compound systems available as variable system slots
  const availableCompounds = useMemo(() => {
    if (systemType !== 'variable') return [];
    // Compound systems already nested in another variable system (prevent double-nesting)
    const alreadyNestedIds = new Set(
      existingSystems
        .filter(s => s.type === 'variable' && s.id !== editingSystem?.id)
        .flatMap(s => s.nestedCompoundIds ?? [])
    );
    return existingSystems.filter(s => {
      if (s.type !== 'compound') return false;
      if (selectedCompoundIds.includes(s.id)) return false;
      if (alreadyNestedIds.has(s.id)) return false;
      const allIds = [s.primaryWeaponId, ...(s.subWeaponIds ?? [])];
      return !allIds.some(id => subunitWeaponIds.has(id));
    });
  }, [systemType, existingSystems, selectedCompoundIds, editingSystem, subunitWeaponIds]);

  // All weapon IDs currently in the system (for BP calculation)
  const allSystemWeapons = useMemo(() => {
    const ids = systemType === 'compound'
      ? [primaryWeaponId, ...selectedSubIds].filter(Boolean) as number[]
      : selectedSubIds;
    const standaloneItems = ids.map(id => {
      const dc = availableWeaponById.get(id);
      return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
    });
    if (systemType !== 'variable') return standaloneItems;
    // Include weapons from nested compound systems
    const compoundItems = selectedCompoundIds.flatMap(cid => {
      const sys = existingSystemById.get(cid);
      if (!sys) return [];
      return [sys.primaryWeaponId, ...sys.subWeaponIds].map(id => {
        const dc = weaponDeckCardById.get(id);
        return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
      });
    });
    return [...standaloneItems, ...compoundItems];
  }, [systemType, primaryWeaponId, selectedSubIds, selectedCompoundIds, availableWeaponById, existingSystemById, weaponDeckCardById]);

  // Variable system "slots" (each standalone weapon or compound system is one slot)
  const variableSlots = useMemo(() => {
    if (systemType !== 'variable') return [];
    const standalone = selectedSubIds.map((id, idx) => {
      const dc = availableWeaponById.get(id);
      return { slotKey: `w-${idx}`, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
    });
    const compound = selectedCompoundIds.map(cid => {
      const sys = existingSystemById.get(cid);
      if (!sys) return { slotKey: `s-${cid}`, baseCost: 0 };
      const sysWeapons = [sys.primaryWeaponId, ...sys.subWeaponIds].map(id => {
        const dc = weaponDeckCardById.get(id);
        return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
      });
      return { slotKey: `s-${cid}`, baseCost: effectiveSystemBP(sys, sysWeapons) };
    });
    return [...standalone, ...compound];
  }, [systemType, selectedSubIds, selectedCompoundIds, availableWeaponById, existingSystemById, weaponDeckCardById]);

  const bpOverrides = useMemo((): Record<number, number> => {
    if (systemType === 'compound' && primaryWeaponId !== null) {
      const overrides: Record<number, number> = {};
      const primary = availableWeaponById.get(primaryWeaponId);
      if (primary) overrides[primaryWeaponId] = (primary.card as any).buildPoint ?? 0;
      selectedSubIds.forEach(id => {
        const dc = availableWeaponById.get(id);
        const base = (dc?.card as any)?.buildPoint ?? 0;
        overrides[id] = compoundSubWeaponCost(base);
      });
      return overrides;
    }
    // Variable system: apply discount per slot
    const overrides: Record<number, number> = {};
    // Standalone weapons: variable discount based on weapon base cost vs other slots
    selectedSubIds.forEach((id, idx) => {
      const dc = availableWeaponById.get(id);
      const base = (dc?.card as any)?.buildPoint ?? 0;
      const otherSlots = variableSlots.filter((_, i) => i !== idx);
      let discount = 0;
      if (base >= 40 && otherSlots.some(s => s.baseCost >= 25)) {
        discount = Math.min(Math.floor(base / 20) * 5, 20);
      }
      overrides[id] = base - discount;
    });
    // Nested compound systems: apply variable discount to the compound system's total effective BP
    // The discount reduces the primary weapon's stored cost; sub-weapons keep compound-discounted cost
    selectedCompoundIds.forEach(cid => {
      const sys = existingSystemById.get(cid);
      if (!sys) return;
      const sysWeapons = [sys.primaryWeaponId, ...sys.subWeaponIds].map(id => {
        const dc = weaponDeckCardById.get(id);
        return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
      });
      const compoundEffectiveBP = effectiveSystemBP(sys, sysWeapons);
      // Variable discount for this compound slot
      const slotIdx = variableSlots.findIndex(s => s.slotKey === `s-${cid}`);
      const otherSlots = variableSlots.filter((_, i) => i !== slotIdx);
      let variableDiscount = 0;
      if (compoundEffectiveBP >= 40 && otherSlots.some(s => s.baseCost >= 25)) {
        variableDiscount = Math.min(Math.floor(compoundEffectiveBP / 20) * 5, 20);
      }
      // Set per-weapon overrides: primary gets variable discount, subs get compound discount
      const primaryDc = weaponDeckCardById.get(sys.primaryWeaponId);
      const primaryBase = (primaryDc?.card as any)?.buildPoint ?? 0;
      overrides[sys.primaryWeaponId] = primaryBase - variableDiscount;
      sys.subWeaponIds.forEach(id => {
        const dc = weaponDeckCardById.get(id);
        const base = (dc?.card as any)?.buildPoint ?? 0;
        overrides[id] = compoundSubWeaponCost(base);
      });
    });
    return overrides;
  }, [systemType, primaryWeaponId, selectedSubIds, selectedCompoundIds, availableWeaponById, variableSlots, existingSystemById, weaponDeckCardById]);

  const totalEffectiveBP = useMemo(() => {
    let total = 0;
    if (systemType === 'compound' && primaryWeaponId !== null) total += bpOverrides[primaryWeaponId] ?? 0;
    total += selectedSubIds.reduce((s, id) => s + (bpOverrides[id] ?? 0), 0);
    if (systemType === 'variable') {
      selectedCompoundIds.forEach(cid => {
        const sys = existingSystemById.get(cid);
        if (!sys) return;
        total += bpOverrides[sys.primaryWeaponId] ?? 0;
        sys.subWeaponIds.forEach(id => { total += bpOverrides[id] ?? 0; });
      });
    }
    return total;
  }, [systemType, primaryWeaponId, selectedSubIds, selectedCompoundIds, bpOverrides, existingSystemById]);

  // Sub-weapon options for compound: cost ≤ primary, and copies added < remaining available
  // (if this weapon is also the primary, one copy is already consumed by the primary slot)
  const compoundSubOptions = useMemo(() => availableWeapons.filter(w => {
    const copiesInSub = selectedSubIds.filter(x => x === w.cardId).length;
    const availForSub = (w.quantity ?? 1) - (w.cardId === primaryWeaponId ? 1 : 0);
    return copiesInSub < availForSub && ((w.card as any).buildPoint ?? 0) <= primaryBase;
  }), [availableWeapons, selectedSubIds, primaryWeaponId, primaryBase]);

  // Options for variable: can add more as long as copies added < deck quantity
  const variableOptions = useMemo(() => availableWeapons.filter(w =>
    selectedSubIds.filter(x => x === w.cardId).length < (w.quantity ?? 1)
  ), [availableWeapons, selectedSubIds]);

  const removeSub = (idx: number) => setSelectedSubIds(ids => ids.filter((_, i) => i !== idx));
  const removeCompound = (cid: string) => setSelectedCompoundIds(ids => ids.filter(x => x !== cid));

  const canAdvance = (): boolean => {
    if (step === 1) return systemName.trim().length > 0;
    if (step === 2) {
      if (systemType === 'compound') return primaryWeaponId !== null && selectedSubIds.length > 0;
      return selectedSubIds.length + selectedCompoundIds.length >= 2;
    }
    return true;
  };

  const handleConfirm = () => {
    const systemId = editingSystem?.id ?? crypto.randomUUID();
    let finalPrimaryId: number;
    let finalSubIds: number[];
    if (systemType === 'compound') {
      finalPrimaryId = primaryWeaponId!;
      finalSubIds = selectedSubIds;
    } else {
      // For variable: standalone weapons go into primaryWeaponId / subWeaponIds
      // If no standalone weapons, use first compound system's primary weapon as primaryWeaponId
      const firstCompound = selectedCompoundIds.length > 0
        ? existingSystemById.get(selectedCompoundIds[0])
        : null;
      finalPrimaryId = selectedSubIds[0] ?? firstCompound?.primaryWeaponId ?? 0;
      finalSubIds = selectedSubIds.length > 0 ? selectedSubIds.slice(1) : [];
    }
    const system: WeaponSystem = {
      id: systemId,
      name: systemName.trim(),
      type: systemType,
      primaryWeaponId: finalPrimaryId,
      subWeaponIds: finalSubIds,
      ...(systemType === 'variable' && selectedCompoundIds.length > 0
        ? { nestedCompoundIds: selectedCompoundIds }
        : {}),
    };
    onConfirm({ system, bpOverrides });
  };

  return (
    <div className="bg-cs-panel p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">{editingSystem ? 'Edit System' : 'New Weapon System'}</h2>
        <div className="text-sm text-cs-dim">Step {step} of 3</div>
      </div>
      <div className="flex gap-1 mb-6">
        {[1, 2, 3].map(i => (
          <div key={i} className={`flex-1 h-1 rounded ${i < step ? 'bg-primary' : i === step ? 'bg-primary/60' : 'bg-cs-raised'}`} />
        ))}
      </div>

      {/* Step 1: Name + Type */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-cs-ghost mb-1">System Name</label>
            <input
              type="text"
              value={systemName}
              onChange={(e) => setSystemName(e.target.value.slice(0, 60))}
              placeholder="e.g. Dual Beam Setup"
              className="w-full border rounded px-3 py-2 bg-cs-surface text-cs-fg"
              maxLength={60}
              autoFocus
            />
            <p className="text-xs text-cs-dim mt-1">{systemName.length}/60 characters</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-cs-ghost mb-2">System Type</label>
            <label className="flex items-start gap-3 p-3 border rounded cursor-pointer hover:bg-cs-panel mb-2">
              <input type="radio" name="systemType" value="compound" checked={systemType === 'compound'} onChange={() => { setSystemType('compound'); setPrimaryWeaponId(null); setSelectedSubIds([]); }} className="mt-1" />
              <div>
                <div className="font-semibold">Compound System</div>
                <div className="text-sm text-cs-dim">One primary weapon plus sub-weapons at half BP cost (rounded up to nearest 5). Sub-weapons must have base cost ≤ primary&apos;s base cost.</div>
              </div>
            </label>
            <label className="flex items-start gap-3 p-3 border rounded cursor-pointer hover:bg-cs-panel">
              <input type="radio" name="systemType" value="variable" checked={systemType === 'variable'} onChange={() => { setSystemType('variable'); setPrimaryWeaponId(null); setSelectedSubIds([]); }} className="mt-1" />
              <div>
                <div className="font-semibold">Variable System</div>
                <div className="text-sm text-cs-dim">Two or more weapons grouped together. Weapons ≥ 40 BP with an eligible partner get a discount of 5 BP per 20 BP of base cost (up to 20 BP off). Variable Systems may contain Compound Systems.</div>
              </div>
            </label>
          </div>
        </div>
      )}

      {/* Step 2: Component Selection */}
      {step === 2 && systemType === 'compound' && (
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Select Components</h3>

          {!primaryWeapon ? (
            /* No primary selected: show list of available weapons to pick as primary */
            <div>
              <label className="block text-sm font-semibold text-cs-ghost mb-1">Choose Primary Weapon</label>
              {availableWeapons.length === 0 ? (
                <p className="text-xs text-cs-dim">No available weapons in deck.</p>
              ) : (
                <div className="border rounded overflow-hidden divide-y max-h-64 overflow-y-auto">
                  {availableWeapons.map(w => (
                    <button
                      key={w.cardId}
                      onClick={() => { setPrimaryWeaponId(w.cardId); setSelectedSubIds([]); }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-cs-panel transition-colors text-left"
                    >
                      <span className="font-medium">{w.card.cardName}</span>
                      <span className="text-cs-dim shrink-0 ml-2">{(w.card as any).buildPoint ?? 0} BP</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Primary selected: show primary + sub-weapon areas */
            <div className="space-y-3">
              {/* Primary weapon selected area */}
              <div>
                <label className="block text-sm font-semibold text-cs-ghost mb-1">Primary Weapon</label>
                <div className="flex items-center justify-between text-sm py-2 px-3 border border-cs-border rounded bg-cs-panel">
                  <span className="font-medium text-cs-fg">{primaryWeapon.card.cardName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-cs-blue-bright font-semibold">{(primaryWeapon.card as any).buildPoint ?? 0} BP</span>
                    <button
                      onClick={() => { setPrimaryWeaponId(null); setSelectedSubIds([]); }}
                      className="text-red-500 hover:text-red-700 font-bold text-sm leading-none"
                      title="Remove primary"
                    >×</button>
                  </div>
                </div>
              </div>

              {/* Sub-weapons selected area */}
              <div>
                <label className="block text-sm font-semibold text-cs-ghost mb-1">Sub-Weapons</label>
                {selectedSubIds.length === 0 && (
                  <p className="text-xs text-cs-dim mb-1">At least 1 sub-weapon required.</p>
                )}
                {selectedSubIds.length > 0 && (
                  <div className="border border-cs-border rounded overflow-hidden divide-y mb-2">
                    {selectedSubIds.map((id, idx) => {
                      const dc = availableWeaponById.get(id);
                      const base = (dc?.card as any)?.buildPoint ?? 0;
                      const cost = compoundSubWeaponCost(base);
                      return (
                        <div key={`${id}-${idx}`} className="flex items-center justify-between text-sm py-1.5 px-3 bg-cs-surface">
                          <span>{dc?.card.cardName ?? `#${id}`}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-green-700 font-semibold">{cost} BP</span>
                            {base !== cost && <span className="text-xs text-cs-dim">(was {base})</span>}
                            <button
                              onClick={() => removeSub(idx)}
                              className="text-red-500 hover:text-red-700 font-bold text-sm leading-none"
                              title="Remove"
                            >×</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Available sub-weapon rows */}
                {compoundSubOptions.length > 0 ? (
                  <div className="border rounded overflow-hidden divide-y max-h-48 overflow-y-auto">
                    {compoundSubOptions.map(w => {
                      const base = (w.card as any).buildPoint ?? 0;
                      const cost = compoundSubWeaponCost(base);
                      return (
                        <button
                          key={w.cardId}
                          onClick={() => setSelectedSubIds(ids => [...ids, w.cardId])}
                          className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-cs-panel transition-colors text-left"
                        >
                          <span>{w.card.cardName}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-cs-dim">{base} BP → {cost} BP</span>
                            <span className="text-green-600 font-bold text-base leading-none">+</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : selectedSubIds.length === 0 && (
                  <p className="text-xs text-cs-dim">No eligible sub-weapons (must cost ≤ primary).</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {step === 2 && systemType === 'variable' && (
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Select Slots <span className="text-sm font-normal text-cs-dim">(minimum 2 — weapons or compound systems)</span></h3>

          {/* Selected slots */}
          {(selectedCompoundIds.length > 0 || selectedSubIds.length > 0) && (
            <div className="border rounded overflow-hidden divide-y">
              {/* Selected compound system slots */}
              {selectedCompoundIds.map(cid => {
                const sys = existingSystemById.get(cid);
                if (!sys) return null;
                const sysWeapons = [sys.primaryWeaponId, ...sys.subWeaponIds].map(id => {
                  const dc = weaponDeckCardById.get(id);
                  return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
                });
                const effectiveBP = effectiveSystemBP(sys, sysWeapons);
                const slotIdx = variableSlots.findIndex(s => s.slotKey === `s-${cid}`);
                const otherSlots = variableSlots.filter((_, i) => i !== slotIdx);
                let variableDiscount = 0;
                if (effectiveBP >= 40 && otherSlots.some(s => s.baseCost >= 25)) {
                  variableDiscount = Math.min(Math.floor(effectiveBP / 20) * 5, 20);
                }
                return (
                  <div key={cid} className="flex items-center justify-between px-3 py-2 bg-cs-panel">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-cs-surface text-cs-blue-bright shrink-0">compound</span>
                      <span className="text-sm font-medium truncate">{sys.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-sm text-cs-blue-bright font-semibold">{effectiveBP - variableDiscount} BP</span>
                      {variableDiscount > 0 && <span className="text-xs text-green-600">−{variableDiscount}</span>}
                      <button
                        onClick={() => removeCompound(cid)}
                        className="text-red-500 hover:text-red-700 font-bold text-sm leading-none"
                        title="Remove"
                      >×</button>
                    </div>
                  </div>
                );
              })}
              {/* Selected standalone weapon slots */}
              {selectedSubIds.map((id, idx) => {
                const dc = availableWeaponById.get(id);
                const base = (dc?.card as any)?.buildPoint ?? 0;
                const override = bpOverrides[id] ?? base;
                const discount = base - override;
                return (
                  <div key={`${id}-${idx}`} className="flex items-center justify-between px-3 py-2 bg-cs-panel">
                    <span className="text-sm">{dc?.card.cardName ?? `#${id}`}</span>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-sm text-cs-ghost font-semibold">{override} BP</span>
                      {discount > 0 && <span className="text-xs text-green-600">−{discount}</span>}
                      <button
                        onClick={() => removeSub(idx)}
                        className="text-red-500 hover:text-red-700 font-bold text-sm leading-none"
                        title="Remove"
                      >×</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {selectedSubIds.length + selectedCompoundIds.length === 1 && (
            <p className="text-sm text-amber-600">Select at least 2 slots for a Variable System.</p>
          )}

          {/* Available compound system rows */}
          {availableCompounds.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-cs-dim uppercase tracking-wide mb-1">Available Compound Systems</label>
              <div className="border rounded overflow-hidden divide-y max-h-40 overflow-y-auto">
                {availableCompounds.map(sys => {
                  const sysWeapons = [sys.primaryWeaponId, ...sys.subWeaponIds].map(id => {
                    const dc = weaponDeckCardById.get(id);
                    return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
                  });
                  const bp = effectiveSystemBP(sys, sysWeapons);
                  return (
                    <button
                      key={sys.id}
                      onClick={() => setSelectedCompoundIds(ids => [...ids, sys.id])}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-cs-panel transition-colors text-left"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-cs-surface text-cs-blue-bright shrink-0">compound</span>
                        <span className="truncate">{sys.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <span className="text-cs-dim">{bp} BP</span>
                        <span className="text-cs-blue font-bold text-base leading-none">+</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Available standalone weapon rows */}
          {variableOptions.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-cs-dim uppercase tracking-wide mb-1">Available Weapons</label>
              <div className="border rounded overflow-hidden divide-y max-h-48 overflow-y-auto">
                {variableOptions.map(w => (
                  <button
                    key={w.cardId}
                    onClick={() => setSelectedSubIds(ids => [...ids, w.cardId])}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-cs-panel transition-colors text-left"
                  >
                    <span>{w.card.cardName}</span>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-cs-dim">{(w.card as any).buildPoint ?? 0} BP</span>
                      <span className="text-green-600 font-bold text-base leading-none">+</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {variableOptions.length === 0 && availableCompounds.length === 0 && selectedSubIds.length + selectedCompoundIds.length === 0 && (
            <p className="text-xs text-cs-dim">No weapons or compound systems available to add.</p>
          )}
        </div>
      )}

      {/* Step 3: Summary */}
      {step === 3 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Confirm</h3>
          <div className="bg-cs-panel rounded p-4 space-y-2">
            <div className="flex justify-between"><span className="font-medium">Name</span><span>{systemName}</span></div>
            <div className="flex justify-between"><span className="font-medium">Type</span><span className="capitalize">{systemType}</span></div>
            <hr />
            {systemType === 'variable' && selectedCompoundIds.map(cid => {
              const sys = existingSystemById.get(cid);
              if (!sys) return null;
              const sysWeapons = [sys.primaryWeaponId, ...sys.subWeaponIds].map(id => {
                const dc = weaponDeckCardById.get(id);
                return { id, baseCost: (dc?.card as any)?.buildPoint ?? 0 };
              });
              const rawBP = effectiveSystemBP(sys, sysWeapons);
              const slotIdx = variableSlots.findIndex(s => s.slotKey === `s-${cid}`);
              const otherSlots = variableSlots.filter((_, i) => i !== slotIdx);
              let vDiscount = 0;
              if (rawBP >= 40 && otherSlots.some(s => s.baseCost >= 25)) {
                vDiscount = Math.min(Math.floor(rawBP / 20) * 5, 20);
              }
              return (
                <div key={cid} className="text-sm border-l-2 border-cs-border pl-2">
                  <div className="flex justify-between font-medium">
                    <span>{sys.name} <span className="text-xs text-cs-blue">[compound]</span></span>
                    <span>{rawBP - vDiscount} BP{vDiscount > 0 && <span className="text-xs text-green-600 ml-1">−{vDiscount}</span>}</span>
                  </div>
                </div>
              );
            })}
            {systemType === 'compound' && primaryWeaponId !== null && (() => {
              const dc = availableWeaponById.get(primaryWeaponId);
              return (
                <div className="flex justify-between text-sm">
                  <span>{dc?.card.cardName ?? primaryWeaponId}<span className="text-xs text-cs-dim ml-1">(primary)</span></span>
                  <span>{bpOverrides[primaryWeaponId] ?? 0} BP</span>
                </div>
              );
            })()}
            {selectedSubIds.map((id, idx) => {
              const dc = availableWeaponById.get(id);
              const base = (dc?.card as any)?.buildPoint ?? 0;
              const cost = bpOverrides[id] ?? base;
              return (
                <div key={`${id}-${idx}`} className="flex justify-between text-sm">
                  <span>{dc?.card.cardName ?? id}{systemType === 'compound' && <span className="text-xs text-cs-dim ml-1">(sub)</span>}</span>
                  <span>{cost} BP{base !== cost && <span className="text-xs text-green-600 ml-1">(was {base})</span>}</span>
                </div>
              );
            })}
            <hr />
            <div className="flex justify-between font-bold"><span>Total</span><span>{totalEffectiveBP} BP</span></div>
          </div>
        </div>
      )}

      <div className="flex justify-between mt-6">
        <button onClick={step === 1 ? onCancel : () => setStep((step - 1) as WizardStep)} className="bg-cs-raised text-cs-ghost px-4 py-2 rounded hover:bg-cs-muted">
          {step === 1 ? 'Cancel' : 'Back'}
        </button>
        {step < 3 ? (
          <button onClick={() => setStep((step + 1) as WizardStep)} disabled={!canAdvance()} className="bg-primary text-white px-4 py-2 rounded hover:opacity-80 disabled:bg-cs-muted disabled:cursor-not-allowed">
            Next
          </button>
        ) : (
          <button onClick={handleConfirm} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Confirm
          </button>
        )}
      </div>
    </div>
  );
}
