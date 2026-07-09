// components/deck-builder/BuildTab.tsx
import React, { useState, useMemo } from 'react';
import { DeckValidationStatus } from '../ui/DeckValidationStatus';
import { PilotLevelSelector } from '../ui/PilotLevelSelector';
import { SkillRankTracker } from '../ui/SkillRankTracker';
import { useCardTooltip } from '../ui/CardTooltip';
import { ICardWithType, IAttack, IWeapon, WeaponSystem } from '../../interfaces/app.interface';
import { IClientDeckCard, ClientValidationResult } from '../../lib/clientDeckValidation';
import { CardType } from '../../lib/cardUtils';
import { CardFilters } from '../../lib/cardFilters';
import { CardFilterSidebar } from './CardFilterSidebar';
import { CardBrowserGrid } from './CardBrowserGrid';
import { DeckCardRow } from './DeckCardRow';
import { WeaponSystemGroup } from './WeaponSystemGroup';
import { useExtrasCatalog } from './useExtrasCatalog';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string; grantedQty?: number };
type ActiveView = 'all' | 'pilot' | 'weapons' | 'sub_systems' | 'extras';

interface DeckStats {
  totalBuildPoints: number;
  pilotDeckCount: number;
  weaponsDeckCount: number;
  subSystemsDeckCount: number;
  totalCards: number;
  pilotLevelCost: number;
  supportUnitCount: number;
}

interface BuildTabProps {
  // Pilot
  pilotRank: number;
  setPilotRank: (rank: number) => void;
  // Validation
  validation: ClientValidationResult;
  deckStats: DeckStats;
  // Card browser
  availableCards: ICardWithType[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  advancedQuery: string;
  setAdvancedQuery: (q: string) => void;
  selectedCardType: CardType | 'all';
  setSelectedCardType: (t: CardType | 'all') => void;
  cardFilters: CardFilters;
  setCardFilter: <K extends keyof CardFilters>(key: K, value: CardFilters[K]) => void;
  resetCardFilters: () => void;
  filteredCards: ICardWithType[];
  allAttackCards: IAttack[];
  allWeaponCards: IWeapon[];
  // Deck management
  deckCards: DeckCard[];
  weaponSystems: WeaponSystem[];
  onAddCard: (cardWithType: ICardWithType) => void;
  onRemoveCard: (cardType: CardType, cardId: number) => void;
  onAddCardFromDeck: (deckCard: DeckCard) => void;
}

export function BuildTab({
  pilotRank, setPilotRank, validation, deckStats,
  availableCards, isLoading, searchQuery, setSearchQuery, advancedQuery, setAdvancedQuery,
  selectedCardType, setSelectedCardType, cardFilters, setCardFilter, resetCardFilters,
  filteredCards, allAttackCards, allWeaponCards,
  deckCards, weaponSystems, onAddCard, onRemoveCard, onAddCardFromDeck,
}: BuildTabProps) {
  const [activeView, setActiveView] = useState<ActiveView>('all');
  const { showTooltip, hideTooltip } = useCardTooltip();
  const { mergedExtras, extrasLoading } = useExtrasCatalog(deckCards, pilotRank);

  const displayedDeckCards = useMemo(() => {
    if (activeView === 'extras') return deckCards.filter(dc => dc.cardType === 'extra');
    const base = (() => {
      if (activeView === 'pilot') return deckCards.filter(dc => dc.cardType === 'skill' || dc.cardType === 'attack');
      if (activeView === 'weapons') return deckCards.filter(dc => dc.cardType === 'weapon');
      if (activeView === 'sub_systems') return deckCards.filter(dc => dc.cardType === 'sub_system');
      // 'all' excludes extras — they live only in the extras view
      return deckCards.filter(dc => dc.cardType !== 'extra');
    })();
    return base
      .filter(dc => {
        if (!dc.systemId) return true;
        const freeCopies = dc.quantity - (dc.systemCopyCount ?? dc.quantity);
        return freeCopies > 0;
      })
      .map(dc => {
        if (!dc.systemId) return dc;
        const freeCopies = dc.quantity - (dc.systemCopyCount ?? dc.quantity);
        return { ...dc, quantity: freeCopies, systemId: undefined } as typeof dc;
      });
  }, [deckCards, activeView]);

  const visibleSystemGroups = useMemo(() => {
    if (activeView === 'sub_systems' || activeView === 'pilot' || activeView === 'extras') return [];
    const nestedInVariable = new Set(
      weaponSystems
        .filter(s => s.type === 'variable')
        .flatMap(s => s.nestedCompoundIds ?? [])
    );
    return weaponSystems.filter(s => !nestedInVariable.has(s.id));
  }, [weaponSystems, activeView]);

  // Pre-aggregated so DeckCardRow/WeaponSystemGroup don't re-scan all deckCards per row.
  const weaponQtyByName = useMemo(() => {
    const m = new Map<string, number>();
    for (const dc of deckCards) {
      if (dc.cardType !== 'weapon') continue;
      const name = (dc.card as IWeapon).cardName;
      m.set(name, (m.get(name) ?? 0) + dc.quantity);
    }
    return m;
  }, [deckCards]);

  const weaponDeckCardById = useMemo(() => {
    const m = new Map<number, DeckCard>();
    for (const dc of deckCards) if (dc.cardType === 'weapon') m.set(dc.cardId, dc);
    return m;
  }, [deckCards]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Column 1 - Pilot & validation */}
      <div className="lg:col-span-1 space-y-6">
        <PilotLevelSelector selectedLevel={pilotRank} onLevelChange={setPilotRank} />
        <SkillRankTracker
          pilotLevel={pilotRank}
          usedRanks={validation.skillRanks.used}
          availableRanks={validation.skillRanks.available}
          remainingRanks={validation.skillRanks.remaining}
          isValid={validation.skillRanks.isValid}
        />
      </div>

      {/* Columns 2-3 - Card Browser */}
      <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-0 lg:self-start">
        <div className="cs-stripe bg-cs-panel p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Card Browser</h2>
          <CardFilterSidebar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            advancedQuery={advancedQuery}
            setAdvancedQuery={setAdvancedQuery}
            selectedCardType={selectedCardType}
            setSelectedCardType={setSelectedCardType}
            cardFilters={cardFilters}
            setCardFilter={setCardFilter}
            resetCardFilters={resetCardFilters}
          />
          <CardBrowserGrid
            filteredCards={filteredCards}
            availableCardsCount={availableCards.length}
            isLoading={isLoading}
            allAttackCards={allAttackCards}
            allWeaponCards={allWeaponCards}
            onAddCard={onAddCard}
          />
        </div>
      </div>

      {/* Column 4 - Deck management */}
      <div className="lg:col-span-1 space-y-6">
        <DeckValidationStatus isValid={validation.isValid} errors={validation.errors} warnings={validation.warnings} />
        <div className="cs-stripe bg-cs-panel p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Current Deck</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {(() => {
              const extrasCount = deckCards.filter(dc => dc.cardType === 'extra').length;
              const nonExtrasTotal = deckStats.totalCards - extrasCount;
              const extrasTotal = mergedExtras.reduce((sum, e) => sum + e.requiredMin + e.addedQty, 0);
              const labels: Record<ActiveView, string> = {
                all: `All (${nonExtrasTotal})`,
                pilot: `Pilot (${deckStats.pilotDeckCount})`,
                weapons: `Weapons (${deckStats.weaponsDeckCount})`,
                sub_systems: `Sub-Systems (${deckStats.subSystemsDeckCount})`,
                extras: `Extras (${extrasTotal})`,
              };
              return (['all', 'pilot', 'weapons', 'sub_systems', 'extras'] as ActiveView[]).map(view => (
                <button
                  key={view}
                  onClick={() => setActiveView(view)}
                  className={`flex-1 py-2 rounded text-sm ${activeView === view ? 'bg-primary text-white' : 'bg-cs-raised hover:bg-cs-muted'}`}
                >
                  {labels[view]}
                </button>
              ));
            })()}
          </div>
          <div className="space-y-2 max-h-[800px] overflow-y-auto">
            {activeView === 'extras' ? (
              extrasLoading ? (
                <p className="text-cs-dim text-sm py-4 text-center">Loading extras…</p>
              ) : mergedExtras.length === 0 ? (
                <p className="text-center py-8 text-cs-dim">No extras for this deck yet.</p>
              ) : (
                <div className="space-y-2">
                  {mergedExtras.map(({ extra, cardNumber, cardId, addedQty, requiredMin }) => {
                    const displayQty = requiredMin + addedQty;
                    const atFloor = addedQty <= 0;
                    return (
                      <div key={cardNumber} className="flex items-center gap-2 p-2 border rounded hover:bg-cs-panel">
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className="font-semibold cursor-pointer hover:underline truncate min-w-0"
                              onClick={() => { setSearchQuery(extra.cardName); setSelectedCardType('extra'); }}
                              onMouseEnter={() => showTooltip({ cardNumber, cardType: 'extra', cardName: extra.cardName })}
                              onMouseLeave={hideTooltip}
                            >
                              {extra.cardName}
                            </p>
                          </div>
                          <p className="text-sm text-cs-ghost">{cardNumber} • extra</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => !atFloor && cardId !== null && onRemoveCard('extra', cardId)}
                            disabled={atFloor}
                            className={`w-7 h-7 flex items-center justify-center rounded text-xl font-bold leading-none ${atFloor ? 'text-cs-ghost cursor-not-allowed' : 'text-red-500 hover:text-red-700 hover:bg-red-50'}`}
                            aria-label="Remove one"
                          >−</button>
                          <span className="font-bold w-8 text-center">×{displayQty}</span>
                          <button
                            onClick={() => onAddCard({ cardType: 'extra', card: extra })}
                            className="w-7 h-7 flex items-center justify-center rounded text-xl font-bold leading-none text-blue-500 hover:text-cs-blue-bright hover:bg-cs-panel"
                            aria-label="Add one"
                          >+</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : displayedDeckCards.length === 0 && visibleSystemGroups.length === 0 ? (
              <p className="text-center py-8 text-cs-dim">
                No cards in {activeView === 'sub_systems' ? 'sub-systems' : activeView === 'all' ? 'deck' : `${activeView} deck`}
              </p>
            ) : (<>
              {displayedDeckCards.map((deckCard, index) => (
                <DeckCardRow
                  key={`deck-${deckCard.cardType}-${deckCard.cardId}-${index}`}
                  deckCard={deckCard}
                  weaponQtyByName={weaponQtyByName}
                  onRemoveCard={onRemoveCard}
                  onAddCardFromDeck={onAddCardFromDeck}
                  setSearchQuery={setSearchQuery}
                  setSelectedCardType={setSelectedCardType}
                />
              ))}
              {visibleSystemGroups.map(system => (
                <WeaponSystemGroup
                  key={system.id}
                  system={system}
                  weaponSystems={weaponSystems}
                  weaponDeckCardById={weaponDeckCardById}
                  setSearchQuery={setSearchQuery}
                  setSelectedCardType={setSelectedCardType}
                />
              ))}
            </>)}
          </div>
        </div>

      </div>
    </div>
  );
}
