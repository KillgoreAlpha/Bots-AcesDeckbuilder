// components/deck-builder/DeckCardRow.tsx
import React from 'react';
import { IAttack, IWeapon, ISkill, ISubSystem, IExtra } from '../../interfaces/app.interface';
import { DeckCard, getDeckCardCost } from '../../lib/clientDeckValidation';
import { CardType } from '../../lib/cardUtils';
import { useCardTooltip } from '../ui/CardTooltip';

const RANK_BADGE_CLASSES: Record<string, string> = {
  S: 'bg-red-100 text-red-700 border-red-500',
  A: 'bg-orange-100 text-orange-700 border-orange-500',
  B: 'bg-yellow-100 text-yellow-700 border-yellow-500',
  C: 'bg-green-100 text-green-700 border-green-500',
  D: 'bg-cs-surface text-cs-blue-bright border-cs-blue',
};

interface DeckCardRowProps {
  deckCard: DeckCard;
  // Pre-aggregated weapon name -> total quantity in deck, so this row doesn't
  // filter/reduce the full deckCards array itself (O(1) lookup vs O(n) per row).
  weaponQtyByName: Map<string, number>;
  onRemoveCard: (cardType: CardType, cardId: number) => void;
  onAddCardFromDeck: (deckCard: DeckCard) => void;
  setSearchQuery: (q: string) => void;
  setSelectedCardType: (t: CardType | 'all') => void;
}

export function DeckCardRow({
  deckCard, weaponQtyByName, onRemoveCard, onAddCardFromDeck, setSearchQuery, setSelectedCardType,
}: DeckCardRowProps) {
  const { showTooltip, hideTooltip } = useCardTooltip();

  const signatureWeaponName = deckCard.cardType === 'attack' ? (deckCard.card as IAttack).baseWeapon : undefined;
  const weaponMax = signatureWeaponName ? weaponQtyByName.get(signatureWeaponName) ?? 0 : undefined;
  const atCap = weaponMax !== undefined && deckCard.quantity >= weaponMax;

  const grantedQty = deckCard.grantedQty ?? 0;
  const atFloor = grantedQty > 0 && deckCard.quantity <= grantedQty;

  // rank only applies to attack/skill cards
  const rank = (deckCard.card as Partial<IAttack & ISkill>).rank;
  // Hide the BP badge entirely for cards with no cost field set at all, rather
  // than showing a misleading "0 BP" (getDeckCardCost always resolves to a number).
  const rawCard = deckCard.card as Partial<IWeapon & IAttack & ISkill & ISubSystem & IExtra>;
  const hasCost = deckCard.bpOverride !== undefined || rawCard.buildPoint !== undefined || rawCard.cost !== undefined;
  const cost = hasCost ? getDeckCardCost(deckCard) : undefined;

  return (
    <div className="flex items-center gap-2 p-2 border rounded hover:bg-cs-panel">
      <div className="flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className="font-semibold cursor-pointer hover:underline truncate min-w-0"
            onClick={() => { setSearchQuery(deckCard.card.cardName); setSelectedCardType(deckCard.cardType as CardType | 'all'); }}
            onMouseEnter={() => showTooltip({ cardNumber: deckCard.cardNumber, cardType: deckCard.cardType, cardName: deckCard.card.cardName })}
            onMouseLeave={hideTooltip}
          >
            {deckCard.card.cardName}
          </p>
          {rank && RANK_BADGE_CLASSES[rank] ? (
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded border shrink-0 ${RANK_BADGE_CLASSES[rank]}`}>{rank}</span>
          ) : cost != null ? (
            <span className="text-xs text-cs-dim font-medium shrink-0">{cost} BP</span>
          ) : null}
        </div>
        <p className="text-sm text-cs-ghost">{deckCard.cardNumber} • {deckCard.cardType}</p>
        {weaponMax !== undefined && (
          <p className={`text-xs ${atCap ? 'text-orange-500 font-medium' : 'text-cs-dim'}`}>
            Signature: {signatureWeaponName} ({weaponMax} in deck)
          </p>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => !atFloor && onRemoveCard(deckCard.cardType as CardType, deckCard.cardId)}
          disabled={atFloor}
          className={`w-7 h-7 flex items-center justify-center rounded text-xl font-bold leading-none ${atFloor ? 'text-cs-ghost cursor-not-allowed' : 'text-red-500 hover:text-red-700 hover:bg-red-50'}`}
          aria-label="Remove one"
        >−</button>
        <span className="font-bold w-8 text-center">
          ×{deckCard.quantity}{weaponMax !== undefined ? `/${weaponMax}` : ''}
        </span>
        {grantedQty > 0 && (
          <span className="text-xs text-cs-dim leading-none" title={`${grantedQty} auto-granted`}>🔒</span>
        )}
        <button onClick={() => onAddCardFromDeck(deckCard)} disabled={atCap} className={`w-7 h-7 flex items-center justify-center rounded text-xl font-bold leading-none ${atCap ? 'text-cs-ghost cursor-not-allowed' : 'text-blue-500 hover:text-cs-blue-bright hover:bg-cs-panel'}`} aria-label="Add one">+</button>
      </div>
    </div>
  );
}
