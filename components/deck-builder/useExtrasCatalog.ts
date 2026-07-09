import { useEffect, useMemo, useState } from 'react';
import { computeRequiredExtras } from '../../lib/deckExtras';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import { IExtra } from '../../interfaces/app.interface';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string };

export interface MergedExtra {
  extra: IExtra;
  cardNumber: string;
  cardId: number | null;
  addedQty: number;
  requiredMin: number;
}

// Fetches the extras catalogue and merges game-mandated required extras
// (computeRequiredExtras) with manually-added extra deck cards.
export function useExtrasCatalog(deckCards: DeckCard[], pilotRank: number) {
  const [allExtras, setAllExtras] = useState<IExtra[]>([]);
  const [extrasLoading, setExtrasLoading] = useState(true);

  useEffect(() => {
    fetch('/api/search/cards?cardType=extra&limit=200&sortBy=name')
      .then(r => r.json())
      .then(data => setAllExtras(data.cards ?? []))
      .catch(() => setAllExtras([]))
      .finally(() => setExtrasLoading(false));
  }, []);

  const requiredExtras = useMemo(() => {
    const cardNumbers = new Set(deckCards.map(dc => dc.cardNumber));
    return computeRequiredExtras(cardNumbers, pilotRank, allExtras);
  }, [deckCards, pilotRank, allExtras]);

  // displayQty = requiredMin + addedQty (additive: required copies are automatic, user adds on top).
  const mergedExtras: MergedExtra[] = useMemo(() => {
    const requiredMap = new Map(
      requiredExtras.map(({ extra, quantity }) => [extra.cardNumber, { extra, requiredMin: quantity }])
    );
    const addedMap = new Map(
      deckCards.filter(dc => dc.cardType === 'extra').map(dc => [dc.cardNumber, dc])
    );
    const allNumbers = new Set([...requiredMap.keys(), ...addedMap.keys()]);
    return Array.from(allNumbers).map(cardNumber => {
      const req = requiredMap.get(cardNumber);
      const dc = addedMap.get(cardNumber);
      return {
        // cardNumber came from requiredMap or addedMap (filtered to cardType === 'extra'),
        // so one of the two is always present and is always an IExtra.
        extra: req?.extra ?? (dc?.card as IExtra),
        cardNumber,
        cardId: dc?.cardId ?? null,
        addedQty: dc?.quantity ?? 0,
        requiredMin: req?.requiredMin ?? 0,
      };
    });
  }, [requiredExtras, deckCards]);

  return { mergedExtras, extrasLoading };
}
