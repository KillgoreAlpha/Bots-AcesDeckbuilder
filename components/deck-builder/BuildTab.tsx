// components/deck-builder/BuildTab.tsx
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { DeckValidationStatus } from '../ui/DeckValidationStatus';
import { PilotLevelSelector } from '../ui/PilotLevelSelector';
import { SkillRankTracker } from '../ui/SkillRankTracker';
import { useCardTooltip, TooltipCard } from '../ui/CardTooltip';
import { ICardWithType, IAttack, IWeapon, WeaponSystem } from '../../interfaces/app.interface';
import { IClientDeckCard, ClientValidationResult } from '../../lib/clientDeckValidation';
import { CardType } from '../../lib/cardUtils';
import { BotsAndAcesCard } from '../ui/BotsAndAcesCard';
import CardImage from '../ui/CardImage';
// import { BuildPointBudget } from '../ui/BuildPointBudget'; // commented out: replaced by bottom stats banner
import { SEARCH_HELP_ROWS } from '../../lib/cardSearchUtils';
import { CardFilters } from '../../lib/cardFilters';
import { getSystemCardNumber } from '../../lib/weaponSystemBP';
import { computeRequiredExtras } from '../../lib/deckExtras';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string; grantedQty?: number };
type ActiveView = 'all' | 'pilot' | 'weapons' | 'sub_systems' | 'extras';

const RANK_BADGE_CLASSES: Record<string, string> = {
  S: 'bg-red-100 text-red-700 border-red-500',
  A: 'bg-orange-100 text-orange-700 border-orange-500',
  B: 'bg-yellow-100 text-yellow-700 border-yellow-500',
  C: 'bg-green-100 text-green-700 border-green-500',
  D: 'bg-cs-surface text-cs-blue-bright border-cs-blue',
};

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
  const [showAdvancedHelp, setShowAdvancedHelp] = useState(false);
  const advancedHelpRef = useRef<HTMLDivElement>(null);
  const { showTooltip, hideTooltip } = useCardTooltip();
  const [allExtras, setAllExtras] = useState<any[]>([]);
  const [extrasLoading, setExtrasLoading] = useState(true);

  const requiredExtras = useMemo(() => {
    const cardNumbers = new Set(deckCards.map(dc => dc.cardNumber));
    return computeRequiredExtras(cardNumbers, pilotRank, allExtras);
  }, [deckCards, pilotRank, allExtras]);

  // Merged flat list for the Extras view: required (computed) + manually added (deckCards).
  // addedQty = copies in deckCards; requiredMin = game-mandated minimum.
  // displayQty = requiredMin + addedQty (additive: required copies are automatic, user adds on top).
  const mergedExtras = useMemo(() => {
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
        extra: req?.extra ?? dc?.card,
        cardNumber,
        cardId: dc?.cardId ?? null,
        addedQty: dc?.quantity ?? 0,
        requiredMin: req?.requiredMin ?? 0,
      };
    });
  }, [requiredExtras, deckCards]);

  useEffect(() => {
    fetch('/api/search/cards?cardType=extra&limit=200&sortBy=name')
      .then(r => r.json())
      .then(data => setAllExtras(data.cards ?? []))
      .catch(() => setAllExtras([]))
      .finally(() => setExtrasLoading(false));
  }, []);

  useEffect(() => {
    if (!showAdvancedHelp) return;
    const handler = (e: MouseEvent) => {
      if (advancedHelpRef.current && !advancedHelpRef.current.contains(e.target as Node)) {
        setShowAdvancedHelp(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showAdvancedHelp]);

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
          <div className="space-y-4 mb-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or number…"
              className="w-full border rounded px-3 py-2 bg-cs-surface text-cs-fg"
            />
            {/* Advanced (Scryfall-style) search */}
            <div className="relative" ref={advancedHelpRef}>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  value={advancedQuery}
                  onChange={(e) => setAdvancedQuery(e.target.value)}
                  placeholder="Effect search… reload / t:weapon a:Beam c:>=100 / n:beam rifle"
                  className="flex-1 border rounded px-3 py-2 text-sm bg-cs-surface text-cs-fg"
                />
                {advancedQuery && (
                  <button
                    onClick={() => setAdvancedQuery('')}
                    className="px-2 py-1 rounded border text-xs text-cs-dim bg-cs-surface hover:bg-cs-panel"
                    aria-label="Clear advanced search"
                  >✕</button>
                )}
                <button
                  onClick={() => setShowAdvancedHelp((v) => !v)}
                  className="px-2 py-1 rounded border text-xs font-bold text-cs-ghost bg-cs-surface hover:bg-cs-panel"
                  aria-label="Search syntax help"
                >?</button>
              </div>
              {showAdvancedHelp && (
                <div className="absolute left-0 top-full mt-1 z-50 w-80 bg-cs-surface border rounded shadow-lg p-3 text-xs text-cs-ghost">
                  <p className="font-bold mb-2">Advanced Search Syntax</p>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="text-left text-cs-dim border-b">
                        <th className="pb-1 pr-2 font-semibold">Syntax</th>
                        <th className="pb-1 pr-2 font-semibold">Meaning</th>
                        <th className="pb-1 font-semibold">Example</th>
                      </tr>
                    </thead>
                    <tbody className="leading-6">
                      {SEARCH_HELP_ROWS.map((row) => (
                        <tr key={row.syntax}>
                          <td className="pr-2 font-mono">{row.syntax}</td>
                          <td className="pr-2">{row.meaning}</td>
                          <td className="font-mono text-primary">{row.example}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 text-cs-dim">Terms are ANDed. Card types: weapon, attack, sub_system, skill</p>
                </div>
              )}
            </div>
            <select
              value={selectedCardType}
              onChange={(e) => {
                setSelectedCardType(e.target.value as CardType | 'all');
              }}
              className="w-full border rounded px-3 py-2 bg-cs-surface text-cs-fg"
            >
              <option value="all">All Card Types</option>
              <option value="weapon">Weapons</option>
              <option value="attack">Attacks</option>
              <option value="sub_system">Sub-Systems</option>
              <option value="skill">Skills</option>
              <option value="extra">Extras</option>
            </select>
            <div className="pt-2 border-t border-cs-border space-y-2">
              <p className="text-sm font-semibold text-cs-ghost">Filters</p>

              {/* Cost — shown at top only in "all" mode */}
              {selectedCardType === 'all' && (
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" placeholder="Min BP" value={cardFilters.minCost}
                    onChange={(e) => setCardFilter('minCost', e.target.value === '' ? '' : Number(e.target.value))}
                    className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  <input type="number" placeholder="Max BP" value={cardFilters.maxCost}
                    onChange={(e) => setCardFilter('maxCost', e.target.value === '' ? '' : Number(e.target.value))}
                    className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                </div>
              )}

              {/* Weapon filters */}
              {selectedCardType === 'weapon' && (
                <div className="space-y-2">
                  <select value={cardFilters.weaponAttribute ?? ''} onChange={(e) => setCardFilter('weaponAttribute', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">All Attributes</option>
                    <option value="Beam">Beam</option>
                    <option value="Heat">Heat</option>
                    <option value="Solid">Solid</option>
                    <option value="None">None</option>
                  </select>
                  <select value={cardFilters.weaponType ?? ''} onChange={(e) => {
                    const val = e.target.value || null;
                    setCardFilter('weaponType', val);
                    if (val !== 'Ranged') { setCardFilter('weaponMinRange', ''); setCardFilter('weaponMaxRange', ''); }
                  }} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">All Types</option>
                    <option value="Ammo">Ammunition</option>
                    <option value="Bit">Bit</option>
                    <option value="Funnel">Funnel</option>
                    <option value="Melee">Melee</option>
                    <option value="Ranged">Ranged</option>
                    <option value="Shield">Shield</option>
                  </select>
                  {cardFilters.weaponType === 'Ranged' && (
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" placeholder="Min Range" value={cardFilters.weaponMinRange}
                        onChange={(e) => setCardFilter('weaponMinRange', e.target.value === '' ? '' : Number(e.target.value))}
                        className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                      <input type="number" placeholder="Max Range" value={cardFilters.weaponMaxRange}
                        onChange={(e) => setCardFilter('weaponMaxRange', e.target.value === '' ? '' : Number(e.target.value))}
                        className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    </div>
                  )}
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={cardFilters.weaponHasLimitedAmmo} onChange={(e) => setCardFilter('weaponHasLimitedAmmo', e.target.checked)} />
                    Limited Ammunition
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={cardFilters.weaponHasDurability} onChange={(e) => setCardFilter('weaponHasDurability', e.target.checked)} />
                    Has Durability
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Min Dmg" value={cardFilters.weaponMinDamage}
                      onChange={(e) => setCardFilter('weaponMinDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    <input type="number" placeholder="Max Dmg" value={cardFilters.weaponMaxDamage}
                      onChange={(e) => setCardFilter('weaponMaxDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Min Dur. Dmg" value={cardFilters.weaponMinDurabilityDamage}
                      onChange={(e) => setCardFilter('weaponMinDurabilityDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    <input type="number" placeholder="Max Dur. Dmg" value={cardFilters.weaponMaxDurabilityDamage}
                      onChange={(e) => setCardFilter('weaponMaxDurabilityDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Min BP" value={cardFilters.minCost}
                      onChange={(e) => setCardFilter('minCost', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    <input type="number" placeholder="Max BP" value={cardFilters.maxCost}
                      onChange={(e) => setCardFilter('maxCost', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  </div>
                </div>
              )}

              {/* Sub-System filters */}
              {selectedCardType === 'sub_system' && (
                <div className="space-y-2">
                  <select value={cardFilters.subSystemType ?? ''} onChange={(e) => {
                    const val = e.target.value || null;
                    setCardFilter('subSystemType', val);
                    if (val !== 'Armor Stack') setCardFilter('subSystemArmorStack', null);
                  }} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">All Sub-System Types</option>
                    <option value="Armor Stack">Armor Stack</option>
                    <option value="Frame">Frame</option>
                    <option value="Hazard">Hazard</option>
                    <option value="Mode">Mode</option>
                    <option value="Overdrive">Overdrive</option>
                    <option value="Psycho">Psycho</option>
                    <option value="Sub-Frame">Sub-Frame</option>
                    <option value="Support Unit">Support Unit</option>
                    <option value="Support Unit Core">Support Unit Core</option>
                  </select>
                  {cardFilters.subSystemType === 'Armor Stack' && (
                    <select value={cardFilters.subSystemArmorStack ?? ''} onChange={(e) => setCardFilter('subSystemArmorStack', e.target.value === '' ? null : Number(e.target.value))} className="w-full border rounded px-2 py-1 text-sm">
                      <option value="">Any Armor Stack</option>
                      {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Armor Stack {n}</option>)}
                    </select>
                  )}
                  <select value={cardFilters.subSystemUptime ?? ''} onChange={(e) => setCardFilter('subSystemUptime', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">Any Uptime</option>
                    <option value="1">Uptime 1</option>
                    <option value="2">Uptime 2</option>
                    <option value="3">Uptime 3</option>
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Min Durability" value={cardFilters.subSystemMinDurability}
                      onChange={(e) => setCardFilter('subSystemMinDurability', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    <input type="number" placeholder="Max Durability" value={cardFilters.subSystemMaxDurability}
                      onChange={(e) => setCardFilter('subSystemMaxDurability', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  </div>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={cardFilters.subSystemPhase} onChange={(e) => setCardFilter('subSystemPhase', e.target.checked)} />
                    Phase Effect
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Min BP" value={cardFilters.minCost}
                      onChange={(e) => setCardFilter('minCost', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    <input type="number" placeholder="Max BP" value={cardFilters.maxCost}
                      onChange={(e) => setCardFilter('maxCost', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  </div>
                </div>
              )}

              {/* Attack filters */}
              {selectedCardType === 'attack' && (
                <div className="space-y-2">
                  <select value={cardFilters.attackType ?? ''} onChange={(e) => {
                    setCardFilter('attackType', e.target.value || null);
                    if (!['Special Attack Skill','Ace Special Attack'].includes(e.target.value)) setCardFilter('attackRank', null);
                  }} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">All Attack Types</option>
                    <option value="Ace Special Attack">Ace Special Attack</option>
                    <option value="Special Attack">Special Attack</option>
                    <option value="Special Attack Skill">Special Attack Skill</option>
                    <option value="Standard Attack">Standard Attack</option>
                  </select>
                  {(cardFilters.attackType === 'Special Attack Skill' || cardFilters.attackType === 'Ace Special Attack') && (
                    <select value={cardFilters.attackRank ?? ''} onChange={(e) => setCardFilter('attackRank', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                      <option value="">All Ranks</option>
                      <option value="S Rank">S Rank</option>
                      <option value="A Rank">A Rank</option>
                      <option value="B Rank">B Rank</option>
                      <option value="C Rank">C Rank</option>
                      <option value="D Rank">D Rank</option>
                    </select>
                  )}
                  <select value={cardFilters.attackWeaponType ?? ''} onChange={(e) => setCardFilter('attackWeaponType', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">All Weapon Types</option>
                    <option value="Melee">Melee</option>
                    <option value="Ranged">Ranged</option>
                    <option value="Universal">Universal</option>
                  </select>
                  <select value={cardFilters.attackAttribute ?? ''} onChange={(e) => setCardFilter('attackAttribute', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">All Attributes</option>
                    <option value="Universal">Universal</option>
                    <option value="Beam">Beam</option>
                    <option value="Heat">Heat</option>
                    <option value="Solid">Solid</option>
                    <option value="Beam/Solid">Beam/Solid</option>
                    <option value="Heat/Beam">Heat/Beam</option>
                    <option value="Solid/Heat">Solid/Heat</option>
                    <option value="Attributeless">Psycho</option>
                  </select>
                  <select value={cardFilters.attackPhase ?? ''} onChange={(e) => setCardFilter('attackPhase', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">Any Phase</option>
                    <option value="Action Phase">Action Phase</option>
                    <option value="Any non-Action Phase">Any non-Action Phase</option>
                    <option value="Flip:">Flip</option>
                    <option value="Sync">Sync</option>
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Min Dmg" value={cardFilters.attackMinDamage}
                      onChange={(e) => setCardFilter('attackMinDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    <input type="number" placeholder="Max Dmg" value={cardFilters.attackMaxDamage}
                      onChange={(e) => setCardFilter('attackMaxDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Min Dur. Dmg" value={cardFilters.attackMinDurabilityDamage}
                      onChange={(e) => setCardFilter('attackMinDurabilityDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                    <input type="number" placeholder="Max Dur. Dmg" value={cardFilters.attackMaxDurabilityDamage}
                      onChange={(e) => setCardFilter('attackMaxDurabilityDamage', e.target.value === '' ? '' : Number(e.target.value))}
                      className="border rounded px-2 py-1 text-sm bg-cs-surface text-cs-fg" min="0" />
                  </div>
                </div>
              )}

              {/* Skill filters */}
              {selectedCardType === 'skill' && (
                <div className="space-y-2">
                  <select value={cardFilters.skillRank ?? ''} onChange={(e) => setCardFilter('skillRank', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">All Ranks</option>
                    <option value="S Rank">S Rank</option>
                    <option value="A Rank">A Rank</option>
                    <option value="B Rank">B Rank</option>
                    <option value="C Rank">C Rank</option>
                    <option value="D Rank">D Rank</option>
                  </select>
                  <select value={cardFilters.skillPhase ?? ''} onChange={(e) => setCardFilter('skillPhase', e.target.value || null)} className="w-full border rounded px-2 py-1 text-sm">
                    <option value="">Select a Phase</option>
                    <option value="Action Phase">Action Phase</option>
                    <option value="Any Phase">Any Phase</option>
                    <option value="Movement Phase">Movement Phase</option>
                    <option value="Standby Phase">Standby Phase</option>
                    <option value="Your Action Phase">Your Action Phase</option>
                  </select>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={cardFilters.skillManeuver} onChange={(e) => setCardFilter('skillManeuver', e.target.checked)} />
                    Maneuver
                  </label>
                </div>
              )}

              <button
                onClick={() => { resetCardFilters(); setSearchQuery(''); setAdvancedQuery(''); }}
                className="w-full mt-1 bg-cs-raised text-cs-ghost px-3 py-1.5 rounded text-sm hover:bg-cs-muted"
              >
                Clear All Filters
              </button>
            </div>
          </div>
          <div className="mb-3 p-2 bg-cs-panel rounded border border-cs-border">
            <p className="text-sm text-cs-ghost">
              {isLoading ? <span className="animate-pulse">Loading cards...</span> : (
                <><strong>{filteredCards.length}</strong> card{filteredCards.length !== 1 ? 's' : ''} found
                  {availableCards.length !== filteredCards.length && <span className="text-cs-dim"> (filtered from {availableCards.length})</span>}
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
                <p className="text-cs-dim text-sm">{availableCards.length > 0 ? 'Try adjusting your filters' : 'No cards available for this type'}</p>
              </div>
            ) : filteredCards.map((cardWithType, index) => {
              let relatedCard: TooltipCard | undefined;
              if (cardWithType.cardType === 'weapon') {
                const sig = allAttackCards.find(a => a.baseWeapon === (cardWithType.card as IWeapon).cardName);
                if (sig) relatedCard = { cardNumber: sig.cardNumber, cardType: 'attack', cardName: sig.cardName };
              } else if (cardWithType.cardType === 'attack') {
                const base = allWeaponCards.find(w => w.cardName === (cardWithType.card as IAttack).baseWeapon);
                if (base) relatedCard = { cardNumber: base.cardNumber, cardType: 'weapon', cardName: base.cardName };
              }
              return (
                <div key={`${cardWithType.cardType}-${cardWithType.card.id}-${index}`}>
                  <BotsAndAcesCard cardWithType={cardWithType} handleAddToDeck={(_ct, _id, _num) => onAddCard(cardWithType)} relatedCard={relatedCard} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Column 4 - Deck management */}
      <div className="lg:col-span-1 space-y-6">
        <DeckValidationStatus isValid={validation.isValid} errors={validation.errors} warnings={validation.warnings} />
        {/* <BuildPointBudget
          currentBuildPoints={deckStats.totalBuildPoints}
          maxBuildPoints={validation.effectiveMaxBP}
          pilotLevelCost={deckStats.pilotLevelCost}
        /> */}
        <div className="cs-stripe bg-cs-panel p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Current Deck</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {(['all', 'pilot', 'weapons', 'sub_systems', 'extras'] as ActiveView[]).map(view => {
              const extrasCount = deckCards.filter(dc => dc.cardType === 'extra').length;
              const nonExtrasTotal = deckStats.totalCards - extrasCount;
              const extrasTotal = mergedExtras.reduce((sum, e) => sum + e.requiredMin + e.addedQty, 0);
              const label =
                view === 'all' ? `All (${nonExtrasTotal})` :
                view === 'pilot' ? `Pilot (${deckStats.pilotDeckCount})` :
                view === 'weapons' ? `Weapons (${deckStats.weaponsDeckCount})` :
                view === 'sub_systems' ? `Sub-Systems (${deckStats.subSystemsDeckCount})` :
                `Extras (${extrasTotal})`;
              return (
                <button
                  key={view}
                  onClick={() => setActiveView(view)}
                  className={`flex-1 py-2 rounded text-sm ${activeView === view ? 'bg-primary text-white' : 'bg-cs-raised hover:bg-cs-muted'}`}
                >
                  {label}
                </button>
              );
            })}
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
              {displayedDeckCards.map((deckCard, index) => {
                const signatureWeaponName = deckCard.cardType === 'attack' ? (deckCard.card as IAttack).baseWeapon : undefined;
                const weaponMax = signatureWeaponName
                  ? deckCards.filter(dc => dc.cardType === 'weapon' && (dc.card as IWeapon).cardName === signatureWeaponName).reduce((sum, dc) => sum + dc.quantity, 0)
                  : undefined;
                const atCap = weaponMax !== undefined && deckCard.quantity >= weaponMax;

                return (
                  <div key={`deck-${deckCard.cardType}-${deckCard.cardId}-${index}`} className="flex items-center gap-2 p-2 border rounded hover:bg-cs-panel">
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
                        {(() => {
                          const c = deckCard.card as any;
                          const rank: string | undefined = c.rank;
                          const cost: number | undefined = deckCard.bpOverride ?? c.buildPoint ?? c.cost;
                          if (rank && RANK_BADGE_CLASSES[rank]) {
                            return <span className={`text-xs font-bold px-1.5 py-0.5 rounded border shrink-0 ${RANK_BADGE_CLASSES[rank]}`}>{rank}</span>;
                          }
                          if (cost != null) return <span className="text-xs text-cs-dim font-medium shrink-0">{cost} BP</span>;
                          return null;
                        })()}
                      </div>
                      <p className="text-sm text-cs-ghost">{deckCard.cardNumber} • {deckCard.cardType}</p>
                      {weaponMax !== undefined && (
                        <p className={`text-xs ${atCap ? 'text-orange-500 font-medium' : 'text-cs-dim'}`}>
                          Signature: {signatureWeaponName} ({weaponMax} in deck)
                        </p>
                      )}
                    </div>
                    {(() => {
                      const grantedQty = deckCard.grantedQty ?? 0;
                      const atFloor = grantedQty > 0 && deckCard.quantity <= grantedQty;
                      return (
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
                      );
                    })()}
                  </div>
                );
              })}
              {visibleSystemGroups.map(system => {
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
                  .map(id => deckCards.find(dc => dc.cardType === 'weapon' && dc.cardId === id))
                  .filter((dc): dc is DeckCard => dc !== undefined);
                const allSystemCards = [
                  ...standaloneCards,
                  ...nestedCompounds.flatMap(c =>
                    [c.primaryWeaponId, ...(c.subWeaponIds ?? [])]
                      .map(id => deckCards.find(dc => dc.cardType === 'weapon' && dc.cardId === id))
                      .filter((dc): dc is DeckCard => dc !== undefined)
                  ),
                ];
                const totalBP = allSystemCards.reduce((s, dc) => s + (dc.bpOverride ?? (dc.card as any).buildPoint ?? 0), 0);
                const durabilities = allSystemCards.map(dc => (dc.card as IWeapon).durability ?? 0);
                const systemCardNumber = getSystemCardNumber(system.type, durabilities);
                return (
                  <div key={system.id} className="border border-cs-border rounded p-2 bg-cs-surface">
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
                      const cost = dc.bpOverride ?? (dc.card as any).buildPoint ?? 0;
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
                        .map(id => deckCards.find(dc => dc.cardType === 'weapon' && dc.cardId === id))
                        .filter((dc): dc is DeckCard => dc !== undefined);
                      const compoundBP = compoundCards.reduce((s, dc) => s + (dc.bpOverride ?? (dc.card as any).buildPoint ?? 0), 0);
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
                            const cost = dc.bpOverride ?? (dc.card as any).buildPoint ?? 0;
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
              })}
            </>)}
          </div>
        </div>

      </div>
    </div>
  );
}
