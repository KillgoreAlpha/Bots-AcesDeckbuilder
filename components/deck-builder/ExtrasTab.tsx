// components/deck-builder/ExtrasTab.tsx
import React, { useState } from 'react';
import { DeckCard } from '../../lib/clientDeckValidation';
import { ICardWithType } from '../../interfaces/app.interface';
import { CardType } from '../../lib/cardUtils';
import { useExtrasCatalog } from './useExtrasCatalog';
import CardImage from '../ui/CardImage';

interface ExtrasTabProps {
  deckCards: DeckCard[];
  pilotRank: number;
  onAddCard: (cardWithType: ICardWithType) => void;
  onRemoveCard: (cardType: CardType, cardId: number) => void;
}

export function ExtrasTab({ deckCards, pilotRank, onAddCard, onRemoveCard }: ExtrasTabProps) {
  const [search, setSearch] = useState('');
  const { allExtras, mergedExtras, extrasLoading } = useExtrasCatalog(deckCards, pilotRank);

  const filteredCatalog = allExtras.filter(extra =>
    search === '' ||
    extra.cardName.toLowerCase().includes(search.toLowerCase()) ||
    (extra.effect ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (extra.deck ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const addedById = new Map(mergedExtras.map(m => [m.extra.id, m]));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Current extras in deck: game-mandated required copies plus manually added ones */}
      <div className="bg-cs-panel p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Extras in Deck</h2>
        {extrasLoading ? (
          <p className="text-cs-dim">Loading…</p>
        ) : mergedExtras.length === 0 ? (
          <p className="text-cs-dim">No extras for this deck yet.</p>
        ) : (
          <div className="space-y-2">
            {mergedExtras.map(({ extra, cardNumber, cardId, addedQty, requiredMin }) => {
              const displayQty = requiredMin + addedQty;
              const atFloor = addedQty <= 0;
              return (
                <div key={cardNumber} className="flex items-center gap-3 p-2 border rounded">
                  <div className="w-12 h-16 shrink-0">
                    <CardImage cardNumber={cardNumber} cardType="extra" cardName={extra.cardName} size="thumbnail" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{extra.cardName}</div>
                    <div className="text-xs text-cs-dim">
                      {extra.deck ?? 'Extra'} • ×{displayQty}{requiredMin > 0 ? ` (${requiredMin} required)` : ''}
                    </div>
                  </div>
                  <button
                    onClick={() => !atFloor && cardId !== null && onRemoveCard('extra', cardId)}
                    disabled={atFloor}
                    className={`text-sm font-medium shrink-0 ${atFloor ? 'text-cs-ghost cursor-not-allowed' : 'text-red-500 hover:text-red-700'}`}
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Extras browser: full catalogue, independent of what's required/added */}
      <div className="bg-cs-panel p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Add Extras</h2>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search extras…"
          className="w-full border rounded px-3 py-2 text-sm mb-4 bg-cs-surface text-cs-fg"
        />
        {extrasLoading ? (
          <p className="text-cs-dim">Loading…</p>
        ) : (
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {filteredCatalog.map(card => {
              const merged = addedById.get(card.id);
              const addedQty = merged?.addedQty ?? 0;
              return (
                <div key={card.id} className="flex items-center gap-3 p-2 border rounded hover:bg-cs-panel">
                  <div className="w-12 h-16 shrink-0">
                    <CardImage cardNumber={card.cardNumber} cardType="extra" cardName={card.cardName} size="thumbnail" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{card.cardName}</div>
                    <div className="text-xs text-cs-dim">{card.deck ?? 'Extra'} • {card.cardNumber}</div>
                    {card.effect && (
                      <div className="text-xs text-cs-dim truncate mt-0.5">{card.effect}</div>
                    )}
                  </div>
                  <button
                    onClick={() => onAddCard({ cardType: 'extra', card })}
                    className="text-sm font-medium shrink-0 text-green-600 hover:text-green-800"
                  >
                    Add{addedQty > 0 ? ` (×${addedQty})` : ''}
                  </button>
                </div>
              );
            })}
            {filteredCatalog.length === 0 && (
              <p className="text-cs-dim text-sm">No extras match your search.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
