// components/deck-builder/WeaponSystemGroup.tsx
import React from 'react';
import { IWeapon, WeaponSystem } from '../../interfaces/app.interface';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import { CardType } from '../../lib/cardUtils';
import { getSystemCardNumber } from '../../lib/weaponSystemBP';
import { useCardTooltip } from '../ui/CardTooltip';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string; grantedQty?: number };

interface WeaponSystemGroupProps {
  system: WeaponSystem;
  weaponSystems: WeaponSystem[];
  // cardId -> weapon deck card, pre-built once by the parent so this component
  // doesn't re-scan the full deckCards array per weapon id (O(1) vs O(n) lookups).
  weaponDeckCardById: Map<number, DeckCard>;
  setSearchQuery: (q: string) => void;
  setSelectedCardType: (t: CardType | 'all') => void;
}

export function WeaponSystemGroup({
  system, weaponSystems, weaponDeckCardById, setSearchQuery, setSelectedCardType,
}: WeaponSystemGroupProps) {
  const { showTooltip, hideTooltip } = useCardTooltip();

  const nestedCompounds: WeaponSystem[] = system.type === 'variable'
    ? (system.nestedCompoundIds ?? [])
        .map(cid => weaponSystems.find(s => s.id === cid))
        .filter((s): s is WeaponSystem => s !== undefined)
    : [];
  const nestedWeaponIdSet = new Set(
    nestedCompounds.flatMap(c => [c.primaryWeaponId, ...(c.subWeaponIds ?? [])])
  );
  // Standalone: direct weapon IDs that aren't owned by a nested compound
  const standaloneIds = [system.primaryWeaponId, ...(system.subWeaponIds ?? [])]
    .filter(id => !nestedWeaponIdSet.has(id));
  const standaloneCards = standaloneIds
    .map(id => weaponDeckCardById.get(id))
    .filter((dc): dc is DeckCard => dc !== undefined);
  const allSystemCards = [
    ...standaloneCards,
    ...nestedCompounds.flatMap(c =>
      [c.primaryWeaponId, ...(c.subWeaponIds ?? [])]
        .map(id => weaponDeckCardById.get(id))
        .filter((dc): dc is DeckCard => dc !== undefined)
    ),
  ];
  const totalBP = allSystemCards.reduce((s, dc) => s + (dc.bpOverride ?? (dc.card as IWeapon).buildPoint ?? 0), 0);
  const durabilities = allSystemCards.map(dc => (dc.card as IWeapon).durability ?? 0);
  const systemCardNumber = getSystemCardNumber(system.type, durabilities);

  return (
    <div className="border border-cs-border rounded p-2 bg-cs-surface">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${system.type === 'compound' ? 'bg-cs-surface text-cs-blue-bright' : 'bg-cs-surface text-primary'}`}>
            {system.type}
          </span>
          <span
            className="font-semibold text-sm cursor-default"
            onMouseEnter={() => showTooltip({ cardNumber: systemCardNumber, cardType: 'extra', cardName: system.name })}
            onMouseLeave={hideTooltip}
          >{system.name}</span>
        </div>
        <span className="text-xs text-cs-dim">{totalBP} BP</span>
      </div>
      {standaloneCards.map((dc, idx) => {
        const cost = dc.bpOverride ?? (dc.card as IWeapon).buildPoint ?? 0;
        const isPrimary = system.type === 'compound' && idx === 0;
        return (
          <div key={`${dc.cardId}-${idx}`} className="flex items-center justify-between text-sm py-0.5 pl-2 border-l-2 border-cs-border ml-1">
            <p
              className="cursor-pointer hover:underline text-cs-fg flex-1"
              onClick={() => { setSearchQuery(dc.card.cardName); setSelectedCardType('weapon'); }}
              onMouseEnter={() => showTooltip({ cardNumber: dc.cardNumber, cardType: dc.cardType, cardName: dc.card.cardName })}
              onMouseLeave={hideTooltip}
            >
              {isPrimary ? '★ ' : '↳ '}{dc.card.cardName}
            </p>
            <span className="text-xs text-cs-dim">{cost} BP</span>
          </div>
        );
      })}
      {nestedCompounds.map(compound => {
        const compoundCards = [compound.primaryWeaponId, ...(compound.subWeaponIds ?? [])]
          .map(id => weaponDeckCardById.get(id))
          .filter((dc): dc is DeckCard => dc !== undefined);
        const compoundBP = compoundCards.reduce((s, dc) => s + (dc.bpOverride ?? (dc.card as IWeapon).buildPoint ?? 0), 0);
        return (
          <div key={compound.id} className="mt-1 border border-cs-border rounded bg-cs-panel p-1 ml-1">
            <div className="flex items-center justify-between mb-0.5">
              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold px-1 py-0.5 rounded bg-cs-surface text-cs-blue-bright">compound</span>
                <span className="text-xs font-semibold text-cs-ghost">{compound.name}</span>
              </div>
              <span className="text-xs text-cs-dim">{compoundBP} BP</span>
            </div>
            {compoundCards.map((dc, idx) => {
              const cost = dc.bpOverride ?? (dc.card as IWeapon).buildPoint ?? 0;
              const isPrimary = idx === 0;
              return (
                <div key={`${dc.cardId}-${idx}`} className="flex items-center justify-between text-sm py-0.5 pl-2 border-l-2 border-cs-border ml-1">
                  <p
                    className="cursor-pointer hover:underline text-cs-fg flex-1"
                    onClick={() => { setSearchQuery(dc.card.cardName); setSelectedCardType('weapon'); }}
                    onMouseEnter={() => showTooltip({ cardNumber: dc.cardNumber, cardType: dc.cardType, cardName: dc.card.cardName })}
                    onMouseLeave={hideTooltip}
                  >
                    {isPrimary ? '★ ' : '↳ '}{dc.card.cardName}
                  </p>
                  <span className="text-xs text-cs-dim">{cost} BP</span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
