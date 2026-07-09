// components/deck-builder/CardFilterSidebar.tsx
import React, { useRef, useState } from 'react';
import { CardType } from '../../lib/cardUtils';
import { CardFilters } from '../../lib/cardFilters';
import { SEARCH_HELP_ROWS } from '../../lib/cardSearchUtils';

interface CardFilterSidebarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  advancedQuery: string;
  setAdvancedQuery: (q: string) => void;
  selectedCardType: CardType | 'all';
  setSelectedCardType: (t: CardType | 'all') => void;
  cardFilters: CardFilters;
  setCardFilter: <K extends keyof CardFilters>(key: K, value: CardFilters[K]) => void;
  resetCardFilters: () => void;
}

export function CardFilterSidebar({
  searchQuery, setSearchQuery, advancedQuery, setAdvancedQuery,
  selectedCardType, setSelectedCardType, cardFilters, setCardFilter, resetCardFilters,
}: CardFilterSidebarProps) {
  const [showAdvancedHelp, setShowAdvancedHelp] = useState(false);
  const advancedHelpRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!showAdvancedHelp) return;
    const handler = (e: MouseEvent) => {
      if (advancedHelpRef.current && !advancedHelpRef.current.contains(e.target as Node)) {
        setShowAdvancedHelp(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showAdvancedHelp]);

  return (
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
  );
}
