// components/deck-builder/DeckStatsBar.tsx
import React, { useMemo } from 'react';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import { IWeapon } from '../../interfaces/app.interface';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string; grantedQty?: number };

interface SkillRankAllocation {
  S: number; A: number; B: number; C: number; D: number;
}

interface DeckStatsBarProps {
  deckCards: DeckCard[];
  deckStats: {
    totalBuildPoints: number;
    pilotDeckCount: number;
    weaponsDeckCount: number;
    subSystemsDeckCount: number;
    totalCards: number;
    pilotLevelCost: number;
    supportUnitCount: number;
  };
  maxBP: number;
  isValid?: boolean;
  skillRanks?: {
    used: SkillRankAllocation;
    available: SkillRankAllocation;
    remaining: SkillRankAllocation;
    isValid: boolean;
  };
}

interface BPBreakdown {
  pilotLevelCost: number;
  weaponsBP: number;
  subSystemsBP: number;
  skillsAttacksBP: number;
}

interface WeaponAttributeCounts {
  beam: number;
  heat: number;
  solid: number;
}

function computeBPBreakdown(deckCards: DeckCard[], pilotLevelCost: number): BPBreakdown {
  let weaponsBP = 0;
  let subSystemsBP = 0;
  let skillsAttacksBP = 0;

  for (const card of deckCards) {
    const { cardType, quantity } = card;
    const c = card.card as any;

    if (cardType === 'weapon') {
      const grantedQty = card.grantedQty ?? 0;
      if (grantedQty > 0) {
        const paidQty = Math.max(0, quantity - grantedQty);
        weaponsBP += (c.buildPoint ?? 0) * paidQty;
      } else {
        weaponsBP += (card.bpOverride ?? (c.buildPoint ?? 0)) * quantity;
      }
    } else if (cardType === 'sub_system') {
      subSystemsBP += (card.bpOverride ?? (c.cost ?? 0)) * quantity;
    } else if (cardType === 'attack') {
      skillsAttacksBP += (c.cost ?? 0) * quantity;
    } else if (cardType === 'skill') {
      skillsAttacksBP += (c.cost ?? 0) * quantity;
    }
  }

  return { pilotLevelCost, weaponsBP, subSystemsBP, skillsAttacksBP };
}

function computeWeaponAttributes(deckCards: DeckCard[]): WeaponAttributeCounts {
  let beam = 0;
  let heat = 0;
  let solid = 0;

  for (const card of deckCards) {
    if (card.cardType !== 'weapon') continue;
    const weapon = card.card as IWeapon;
    const attr = (weapon.attribute ?? '').toLowerCase();
    if (attr === 'beam') beam += card.quantity;
    else if (attr === 'heat') heat += card.quantity;
    else if (attr === 'solid') solid += card.quantity;
  }

  return { beam, heat, solid };
}

const SEGMENT_CONFIG = [
  { key: 'pilotLevelCost' as const, label: 'Pilot Lv', color: 'bg-cs-blue', textColor: 'text-cs-blue-bright', dotColor: 'bg-cs-blue' },
  { key: 'weaponsBP' as const, label: 'Weapons', color: 'bg-cs-blue', textColor: 'text-cs-blue-bright', dotColor: 'bg-cs-blue' },
  { key: 'subSystemsBP' as const, label: 'Sub-Sys', color: 'bg-purple-500', textColor: 'text-purple-400', dotColor: 'bg-purple-500' },
  { key: 'skillsAttacksBP' as const, label: 'Skills/Atk', color: 'bg-green-500', textColor: 'text-green-400', dotColor: 'bg-green-500' },
];

export function DeckStatsBar({ deckCards, deckStats, maxBP, isValid, skillRanks }: DeckStatsBarProps) {
  const breakdown = useMemo(
    () => computeBPBreakdown(deckCards, deckStats.pilotLevelCost),
    [deckCards, deckStats.pilotLevelCost]
  );

  const weaponAttrs = useMemo(() => computeWeaponAttributes(deckCards), [deckCards]);

  const totalUsed = deckStats.totalBuildPoints;
  const bpPercent = maxBP > 0 ? Math.min(100, (totalUsed / maxBP) * 100) : 0;
  const isOverBudget = totalUsed > maxBP;

  // Compute widths for stacked bar segments (capped at 100% total)
  const segmentWidths = useMemo(() => {
    if (maxBP <= 0) return { pilotLevelCost: 0, weaponsBP: 0, subSystemsBP: 0, skillsAttacksBP: 0 };
    const total = breakdown.pilotLevelCost + breakdown.weaponsBP + breakdown.subSystemsBP + breakdown.skillsAttacksBP;
    const scale = total > maxBP ? maxBP / total : 1;
    return {
      pilotLevelCost: (breakdown.pilotLevelCost / maxBP) * scale * 100,
      weaponsBP: (breakdown.weaponsBP / maxBP) * scale * 100,
      subSystemsBP: (breakdown.subSystemsBP / maxBP) * scale * 100,
      skillsAttacksBP: (breakdown.skillsAttacksBP / maxBP) * scale * 100,
    };
  }, [breakdown, maxBP]);

  return (
    <div className="w-full">
      {/* Top row: card counts + BP total + validity */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-cs-ghost">
            Pilot Deck: <span className={`${deckStats.pilotDeckCount === 60 ? 'text-green-700' : 'text-cs-fg'}`}>{deckStats.pilotDeckCount}/60</span>
          </span>
          <span className="text-cs-dim">|</span>
          <span className="font-semibold text-cs-ghost">
            Weapons: <span className="text-cs-fg">{deckStats.weaponsDeckCount}</span>
          </span>
          <span className="text-cs-dim">|</span>
          <span className="font-semibold text-cs-ghost">
            Sub-Systems: <span className="text-cs-fg">{deckStats.subSystemsDeckCount}</span>
          </span>
          <span className="text-cs-dim">|</span>
          <span className="font-semibold text-cs-ghost">
            Total: <span className="text-cs-fg">{deckStats.totalCards}</span>
          </span>
          {isValid !== undefined && (
            <>
              <span className="text-cs-dim">|</span>
              <span className={`font-bold text-sm ${isValid ? 'text-green-600' : 'text-red-600'}`}>
                {isValid ? '✓ Valid' : '✗ Invalid'}
              </span>
            </>
          )}
        </div>
        <div className={`text-sm font-bold ${isOverBudget ? 'text-red-600' : 'text-cs-ghost'}`}>
          {totalUsed} / {maxBP} BP
          {isOverBudget && <span className="ml-1 text-xs font-normal text-red-500">(over budget)</span>}
        </div>
      </div>

      {/* Stacked bar */}
      <div className="h-4 w-full bg-cs-surface rounded overflow-hidden flex mb-1">
        {SEGMENT_CONFIG.map(({ key, color }) => {
          const width = segmentWidths[key];
          if (width <= 0) return null;
          return (
            <div
              key={key}
              className={`${color} h-full transition-all duration-300`}
              style={{ width: `${width}%` }}
              title={`${SEGMENT_CONFIG.find(s => s.key === key)?.label}: ${breakdown[key]} BP`}
            />
          );
        })}
        {/* Remaining (empty) portion */}
        <div
          className="h-full bg-cs-surface flex-1"
          style={{ minWidth: 0 }}
        />
      </div>

      {/* Legend row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {SEGMENT_CONFIG.map(({ key, label, dotColor, textColor }) => (
          <div key={key} className="flex items-center gap-1">
            <span className={`inline-block w-2.5 h-2.5 rounded-sm ${dotColor}`} />
            <span className={`text-xs ${textColor} font-medium`}>
              {label}: {breakdown[key]} BP
            </span>
          </div>
        ))}

        {/* Skill rank usage */}
        {skillRanks && (['S', 'A', 'B', 'C', 'D'] as const).some(r => skillRanks.available[r] > 0) && (
          <>
            <span className="text-cs-ghost text-xs">|</span>
            {(['S', 'A', 'B', 'C', 'D'] as const).map(rank => {
              const avail = skillRanks.available[rank];
              if (avail === 0) return null;
              const used = skillRanks.used[rank];
              const over = used > avail;
              return (
                <div key={rank} className="flex items-center gap-1">
                  <span className={`text-xs font-medium ${over ? 'text-red-600' : 'text-cs-ghost'}`}>
                    {rank}: <span className={over ? 'text-red-600 font-bold' : 'text-cs-fg'}>{used}/{avail}</span>
                  </span>
                </div>
              );
            })}
          </>
        )}

        {/* Weapon attribute pips */}
        {(weaponAttrs.beam > 0 || weaponAttrs.heat > 0 || weaponAttrs.solid > 0) && (
          <>
            <span className="text-cs-ghost text-xs">|</span>
            {weaponAttrs.beam > 0 && (
              <div className="flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <span className="text-xs text-yellow-700 font-medium">Beam: {weaponAttrs.beam}</span>
              </div>
            )}
            {weaponAttrs.heat > 0 && (
              <div className="flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-xs text-red-700 font-medium">Heat: {weaponAttrs.heat}</span>
              </div>
            )}
            {weaponAttrs.solid > 0 && (
              <div className="flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-cs-muted" />
                <span className="text-xs text-cs-ghost font-medium">Solid: {weaponAttrs.solid}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
