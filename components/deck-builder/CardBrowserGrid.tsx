// components/deck-builder/CardBrowserGrid.tsx
import React, { useMemo } from 'react';
import { ICardWithType, IAttack, IWeapon } from '../../interfaces/app.interface';
import { TooltipCard } from '../ui/CardTooltip';
import { BotsAndAcesCard } from '../ui/BotsAndAcesCard';

interface CardBrowserGridProps {
  filteredCards: ICardWithType[];
  availableCardsCount: number;
  isLoading: boolean;
  allAttackCards: IAttack[];
  allWeaponCards: IWeapon[];
  onAddCard: (cardWithType: ICardWithType) => void;
}

export function CardBrowserGrid({
  filteredCards, availableCardsCount, isLoading, allAttackCards, allWeaponCards, onAddCard,
}: CardBrowserGridProps) {
  // O(1) lookups instead of re-scanning allAttackCards/allWeaponCards per card per render.
  const attackByBaseWeapon = useMemo(() => {
    const m = new Map<string, IAttack>();
    for (const a of allAttackCards) if (a.baseWeapon) m.set(a.baseWeapon, a);
    return m;
  }, [allAttackCards]);

  const weaponByName = useMemo(() => {
    const m = new Map<string, IWeapon>();
    for (const w of allWeaponCards) m.set(w.cardName, w);
    return m;
  }, [allWeaponCards]);

  return (
    <>
      <div className="mb-3 p-2 bg-cs-panel rounded border border-cs-border">
        <p className="text-sm text-cs-ghost">
          {isLoading ? <span className="animate-pulse">Loading cards...</span> : (
            <><strong>{filteredCards.length}</strong> card{filteredCards.length !== 1 ? 's' : ''} found
              {availableCardsCount !== filteredCards.length && <span className="text-cs-dim"> (filtered from {availableCardsCount})</span>}
            </>
          )}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-4 max-h-[calc(100vh-22rem)] overflow-y-auto">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-3 text-cs-ghost">Loading cards...</p>
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-cs-dim text-lg mb-2">No cards found</p>
            <p className="text-cs-dim text-sm">{availableCardsCount > 0 ? 'Try adjusting your filters' : 'No cards available for this type'}</p>
          </div>
        ) : filteredCards.map((cardWithType) => {
          let relatedCard: TooltipCard | undefined;
          if (cardWithType.cardType === 'weapon') {
            const sig = attackByBaseWeapon.get((cardWithType.card as IWeapon).cardName);
            if (sig) relatedCard = { cardNumber: sig.cardNumber, cardType: 'attack', cardName: sig.cardName };
          } else if (cardWithType.cardType === 'attack') {
            const base = weaponByName.get((cardWithType.card as IAttack).baseWeapon ?? '');
            if (base) relatedCard = { cardNumber: base.cardNumber, cardType: 'weapon', cardName: base.cardName };
          }
          return (
            <div key={`${cardWithType.cardType}-${cardWithType.card.id}`}>
              <BotsAndAcesCard cardWithType={cardWithType} handleAddToDeck={() => onAddCard(cardWithType)} relatedCard={relatedCard} />
            </div>
          );
        })}
      </div>
    </>
  );
}
