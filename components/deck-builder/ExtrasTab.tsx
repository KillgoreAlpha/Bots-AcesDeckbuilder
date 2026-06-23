// components/deck-builder/ExtrasTab.tsx
import React, { useEffect, useState } from 'react';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import CardImage from '../ui/CardImage';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string };

interface ExtrasTabProps {
  deckCards: DeckCard[];
  onAddExtra: (card: any) => void;
  onRemoveExtra: (cardId: number) => void;
}

export function ExtrasTab({ deckCards, onAddExtra, onRemoveExtra }: ExtrasTabProps) {
  const [allExtras, setAllExtras] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/search/cards?cardType=extra&limit=200&sortBy=name')
      .then(r => r.json())
      .then(data => setAllExtras(data.cards ?? []))
      .catch(() => setAllExtras([]))
      .finally(() => setLoading(false));
  }, []);

  const currentExtraIds = new Set(
    deckCards.filter(dc => dc.cardType === 'extra').map(dc => dc.cardId)
  );

  const filtered = allExtras.filter(e =>
    search === '' ||
    e.cardName.toLowerCase().includes(search.toLowerCase()) ||
    (e.effect ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (e.deck ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const currentExtras = deckCards.filter(dc => dc.cardType === 'extra');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Current extras in deck */}
      <div className="bg-cs-panel p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Extras in Deck</h2>
        {currentExtras.length === 0 ? (
          <p className="text-cs-dim">No extra cards added yet.</p>
        ) : (
          <div className="space-y-2">
            {currentExtras.map(dc => (
              <div key={dc.cardId} className="flex items-center gap-3 p-2 border rounded">
                <div className="w-12 h-16 shrink-0">
                  <CardImage cardNumber={dc.cardNumber} cardType="extra" cardName={dc.card.cardName} size="thumbnail" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{dc.card.cardName}</div>
                  <div className="text-xs text-cs-dim">{(dc.card as any).deck ?? 'Extra'}</div>
                </div>
                <button
                  onClick={() => onRemoveExtra(dc.cardId)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Extras browser */}
      <div className="bg-cs-panel p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Add Extras</h2>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search extras…"
          className="w-full border rounded px-3 py-2 text-sm mb-4 bg-cs-surface text-cs-fg"
        />
        {loading ? (
          <p className="text-cs-dim">Loading…</p>
        ) : (
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {filtered.map(card => {
              const alreadyAdded = currentExtraIds.has(card.id);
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
                    onClick={() => !alreadyAdded && onAddExtra(card)}
                    disabled={alreadyAdded}
                    className={`text-sm font-medium shrink-0 ${
                      alreadyAdded
                        ? 'text-cs-ghost cursor-not-allowed'
                        : 'text-green-600 hover:text-green-800'
                    }`}
                  >
                    {alreadyAdded ? 'Added' : 'Add'}
                  </button>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-cs-dim text-sm">No extras match your search.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
