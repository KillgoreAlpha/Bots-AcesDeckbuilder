/**
 * Export Utilities for Deck Sharing
 * 
 * Provides functions to export decks in various formats:
 * - Plain text
 * - JSON
 * - CSV
 * - PDF (using jspdf)
 * - Image (using html-to-image)
 */

import type { Deck, DeckCard } from '@prisma/client';
import { getCardFromDeckCard } from './cardUtils';
import { getCardImagePath } from './cardImages';
import { compoundSubWeaponCost, variableSubWeaponDiscount, effectiveSystemBP, getSystemCardNumber } from './weaponSystemBP';

function parseWeaponSystems(raw: any): any[] {
  if (!raw) return [];
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

interface CardImageData {
  dataUrl: string;
  width: number;
  height: number;
}

async function loadImageData(src: string): Promise<CardImageData | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 300;
      canvas.height = img.naturalHeight || 420;
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve(null); return; }
      ctx.drawImage(img, 0, 0);
      resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.85), width: canvas.width, height: canvas.height });
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Type for deck with all relations loaded
export interface DeckWithCards extends Deck {
  deckCards: DeckCard[];
  user?: {
    name: string | null;
    email?: string | null;
  };
  supportUnitSlots?: {
    cardNumber: string;
    slotIndex: number;
    loadout: { cardType: string; cardId: number; quantity: number }[];
  }[];
}

/**
 * Export deck as plain text format
 */
export function exportDeckAsText(deck: DeckWithCards): string {
  const lines: string[] = [];
  
  // Header
  lines.push('='.repeat(50));
  lines.push(`DECK: ${deck.title}`);
  lines.push('='.repeat(50));
  lines.push('');
  
  if (deck.description) {
    lines.push(`Description: ${deck.description}`);
    lines.push('');
  }
  
  // Metadata
  lines.push(`Creator: ${deck.user?.name || 'Unknown'}`);
  lines.push(`Created: ${new Date(deck.createdAt).toLocaleDateString()}`);
  lines.push(`Pilot Rank: ${deck.pilotRank}`);
  lines.push(`Build Points: ${deck.totalBuildPoints}/750 BP`);
  lines.push(`Status: ${deck.isLegal ? '✓ Legal' : '✗ Invalid'}`);
  lines.push('');
  
  // Group cards by type
  const pilotDeckCards: DeckCard[] = [];
  const weaponsDeckCards: DeckCard[] = [];
  let terrainCard: DeckCard | null = null;
  
  for (const deckCard of deck.deckCards) {
    const cardType = deckCard.cardType;
    if (cardType === 'skill' || cardType === 'attack') {
      pilotDeckCards.push(deckCard);
    } else if (cardType === 'weapon' || cardType === 'sub_system') {
      weaponsDeckCards.push(deckCard);
    } else if (cardType === 'terrain') {
      terrainCard = deckCard;
    }
  }
  
  // Pilot Deck Section
  const pilotDeckCount = pilotDeckCards.reduce((sum, dc) => sum + dc.quantity, 0);
  lines.push(`=== PILOT DECK (${pilotDeckCount} cards) ===`);
  lines.push('');
  
  // Group by skills and attacks
  const skills = pilotDeckCards.filter(dc => dc.cardType === 'skill');
  const attacks = pilotDeckCards.filter(dc => dc.cardType === 'attack');
  
  if (skills.length > 0) {
    lines.push('Skills:');
    for (const deckCard of skills) {
      const result = getCardFromDeckCard(deckCard);
      if (result) {
        const cost = (result.card as any).cost || 0;
        const costStr = cost > 0 ? ` - ${cost} BP` : '';
        lines.push(`  ${deckCard.quantity}x ${result.card.cardName} [${result.card.cardNumber}]${costStr}`);
      }
    }
    lines.push('');
  }
  
  if (attacks.length > 0) {
    lines.push('Attacks:');
    for (const deckCard of attacks) {
      const result = getCardFromDeckCard(deckCard);
      if (result) {
        const cost = (result.card as any).cost || 0;
        const costStr = cost > 0 ? ` - ${cost} BP` : '';
        lines.push(`  ${deckCard.quantity}x ${result.card.cardName} [${result.card.cardNumber}]${costStr}`);
      }
    }
    lines.push('');
  }
  
  // Weapons Deck Section
  const weaponsDeckCount = weaponsDeckCards.reduce((sum, dc) => sum + dc.quantity, 0);
  lines.push(`=== WEAPONS DECK (${weaponsDeckCount} cards) ===`);
  lines.push('');
  
  // Group by weapons and sub-systems
  const weapons = weaponsDeckCards.filter(dc => dc.cardType === 'weapon');
  const subSystems = weaponsDeckCards.filter(dc => dc.cardType === 'sub_system');

  const weaponSystems = parseWeaponSystems((deck as any).weaponSystems);
  // Compound system IDs that are nested inside a variable system
  const nestedCompoundIdSet = new Set<string>(
    weaponSystems.flatMap((s: any) => s.nestedCompoundIds ?? [])
  );
  // All weapon card IDs that belong to any system (including nested compounds)
  const systemWeaponCardIds = new Set<number>(
    weaponSystems.flatMap((s: any) => {
      const direct = [s.primaryWeaponId, ...(s.subWeaponIds ?? [])].map(Number).filter(Boolean);
      const nested = (s.nestedCompoundIds ?? []).flatMap((cid: string) => {
        const cs = weaponSystems.find((ps: any) => ps.id === cid);
        return cs ? [cs.primaryWeaponId, ...(cs.subWeaponIds ?? [])].map(Number).filter(Boolean) : [];
      });
      return [...direct, ...nested];
    })
  );

  if (weapons.length > 0) {
    lines.push('Weapons:');

    // Standalone weapons (not in any system)
    for (const deckCard of weapons) {
      if (systemWeaponCardIds.has(deckCard.cardId)) continue;
      const result = getCardFromDeckCard(deckCard);
      if (result) {
        const bp = (result.card as any).buildPoint || 0;
        lines.push(`  ${deckCard.quantity}x ${result.card.cardName} [${result.card.cardNumber}] - ${bp} BP`);
      }
    }

    // Weapon systems (skip nested compounds — rendered within their parent variable)
    for (const system of weaponSystems) {
      if (nestedCompoundIdSet.has(system.id)) continue;
      const primaryId = Number(system.primaryWeaponId);
      const subIds: number[] = (system.subWeaponIds ?? []).map(Number);
      const typeLabel = system.type === 'compound' ? '[Compound]' : '[Variable]';
      lines.push(`  ${typeLabel} ${system.name}`);

      if (system.type === 'compound') {
        const primaryDc = weapons.find(dc => dc.cardId === primaryId);
        const primaryResult = primaryDc ? getCardFromDeckCard(primaryDc) : null;
        if (primaryResult) {
          const bp = (primaryResult.card as any).buildPoint || 0;
          lines.push(`    * ${primaryResult.card.cardName} [${primaryResult.card.cardNumber}] - ${bp} BP`);
        }
        for (const id of subIds) {
          const dc = weapons.find(w => w.cardId === id);
          const result = dc ? getCardFromDeckCard(dc) : null;
          if (result) {
            const base = (result.card as any).buildPoint || 0;
            const cost = compoundSubWeaponCost(base);
            lines.push(`    > ${result.card.cardName} [${result.card.cardNumber}] - ${cost} BP${base !== cost ? ` (was ${base} BP)` : ''}`);
          }
        }
      } else {
        // Variable: compute all slot BPs for variable discount calculation
        const standaloneIds = [primaryId, ...subIds].filter(id => id !== 0);
        const nestedCompounds: any[] = (system.nestedCompoundIds ?? [])
          .map((cid: string) => weaponSystems.find((ps: any) => ps.id === cid))
          .filter(Boolean);

        const standaloneSlots = standaloneIds.map(id => {
          const dc = weapons.find(w => w.cardId === id);
          const result = dc ? getCardFromDeckCard(dc) : null;
          return { id, baseCost: result ? ((result.card as any).buildPoint || 0) : 0, result };
        });
        const compoundSlots = nestedCompounds.map((cs: any) => {
          const csWeapons = [cs.primaryWeaponId, ...(cs.subWeaponIds ?? [])].map((id: number) => {
            const dc = weapons.find(w => w.cardId === id);
            const r = dc ? getCardFromDeckCard(dc) : null;
            return { id, baseCost: r ? ((r.card as any).buildPoint || 0) : 0 };
          });
          return { id: Number(cs.primaryWeaponId), baseCost: effectiveSystemBP(cs, csWeapons), cs };
        });
        const allVariableSlots = [
          ...standaloneSlots.map(s => ({ id: s.id, baseCost: s.baseCost })),
          ...compoundSlots.map(s => ({ id: s.id, baseCost: s.baseCost })),
        ];

        for (const { id, baseCost, result } of standaloneSlots) {
          if (!result) continue;
          const discount = variableSubWeaponDiscount(id, allVariableSlots);
          const effectiveBP = baseCost - discount;
          lines.push(`    > ${result.card.cardName} [${result.card.cardNumber}] - ${effectiveBP} BP${discount > 0 ? ` (was ${baseCost} BP)` : ''}`);
        }

        for (const { baseCost, cs } of compoundSlots) {
          const csPrimary = Number(cs.primaryWeaponId);
          const csSubs: number[] = (cs.subWeaponIds ?? []).map(Number);
          const discount = variableSubWeaponDiscount(csPrimary, allVariableSlots);
          const effectiveBP = baseCost - discount;
          lines.push(`    [Compound] ${cs.name} - ${effectiveBP} BP${discount > 0 ? ` (was ${baseCost} BP)` : ''}`);
          const primaryDc = weapons.find(w => w.cardId === csPrimary);
          const primaryResult = primaryDc ? getCardFromDeckCard(primaryDc) : null;
          if (primaryResult) {
            const bp = (primaryResult.card as any).buildPoint || 0;
            lines.push(`      * ${primaryResult.card.cardName} [${primaryResult.card.cardNumber}] - ${bp} BP`);
          }
          for (const id of csSubs) {
            const dc = weapons.find(w => w.cardId === id);
            const result = dc ? getCardFromDeckCard(dc) : null;
            if (result) {
              const base = (result.card as any).buildPoint || 0;
              const cost = compoundSubWeaponCost(base);
              lines.push(`      > ${result.card.cardName} [${result.card.cardNumber}] - ${cost} BP${base !== cost ? ` (was ${base} BP)` : ''}`);
            }
          }
        }
      }
    }

    lines.push('');
  }
  
  if (subSystems.length > 0) {
    lines.push('Sub-Systems:');
    for (const deckCard of subSystems) {
      const result = getCardFromDeckCard(deckCard);
      if (result) {
        const cost = (result.card as any).cost || 0;
        lines.push(`  ${deckCard.quantity}x ${result.card.cardName} [${result.card.cardNumber}] - ${cost} BP`);
      }
    }
    lines.push('');
  }

  // Support Units Section
  const slots = deck.supportUnitSlots ?? [];
  if (slots.length > 0) {
    lines.push('=== SUPPORT UNITS ===');
    lines.push('');
    // Count how many slots share each cardNumber to know when to show #N suffix
    const slotCounts = slots.reduce<Record<string, number>>((acc, s) => {
      acc[s.cardNumber] = (acc[s.cardNumber] ?? 0) + 1;
      return acc;
    }, {});
    for (const slot of slots) {
      // Look up the SU sub-system name from deckCards
      const suDeckCard = deck.deckCards.find(
        dc => dc.cardType === 'sub_system' && dc.cardNumber === slot.cardNumber
      );
      const suResult = suDeckCard ? getCardFromDeckCard(suDeckCard) : null;
      const suName = suResult?.card.cardName ?? slot.cardNumber;
      const hasMultiple = (slotCounts[slot.cardNumber] ?? 1) > 1;
      const heading = hasMultiple ? `${suName} #${slot.slotIndex + 1}` : suName;
      lines.push(`${heading} [${slot.cardNumber}]:`);
      if (slot.loadout.length === 0) {
        lines.push('  No loadout assigned');
      } else {
        for (const lc of slot.loadout) {
          const lcDeckCard = deck.deckCards.find(
            dc => dc.cardType === lc.cardType && (dc as any).cardId === lc.cardId
          );
          const lcResult = lcDeckCard ? getCardFromDeckCard(lcDeckCard) : null;
          if (lcResult) {
            const cost = (lcResult.card as any).buildPoint ?? (lcResult.card as any).cost ?? 0;
            const costStr = cost > 0 ? ` - ${cost} BP` : '';
            lines.push(`  ${lc.quantity}x ${lcResult.card.cardName} [${lcResult.card.cardNumber}]${costStr}`);
          }
        }
      }
      lines.push('');
    }
  }

  // Terrain Section
  if (terrainCard) {
    lines.push('=== TERRAIN ===');
    lines.push('');
    const result = getCardFromDeckCard(terrainCard);
    if (result) {
      lines.push(`  1x ${result.card.cardName} [${result.card.cardNumber}]`);
    }
    lines.push('');
  }
  
  lines.push('='.repeat(50));
  lines.push(`Total Cards: ${pilotDeckCount + weaponsDeckCount + (terrainCard ? 1 : 0)}`);
  lines.push(`Total Build Points: ${deck.totalBuildPoints} BP`);
  lines.push('='.repeat(50));
  
  return lines.join('\n');
}

/**
 * Pure, browser-free function that builds the deck export data object.
 * Can be called from both client (via exportDeckAsJSON) and server (API route).
 */
export function buildDeckExportData(
  deck: DeckWithCards,
  options: { includeExtras?: boolean; extraRecords?: Record<string, any> } = {}
): any {
  const deckData: any = {
    format: 'bots-and-aces-deck',
    version: '1.0',
    exportedAt: new Date().toISOString(),
    deck: {
      name: deck.title,
      description: deck.description || '',
      pilotRank: deck.pilotRank,
      createdAt: new Date(deck.createdAt).toISOString(),
      creator: deck.user?.name || 'Unknown',
      isPublic: deck.isPublic,
      cards: {
        pilot: [] as any[],
        weapons: [] as any[],
        subSystems: [] as any[],
        terrain: [] as any[],
        extras: [] as any[],
      },
      stats: {
        totalBuildPoints: deck.totalBuildPoints,
        totalCards: deck.deckCards.reduce((sum, dc) => sum + dc.quantity, 0),
        isLegal: deck.isLegal,
      },
    },
  };

  const cardBackMap: Record<string, string> = {
    weapon:     '/card-images/weapons/WeaponsBack.png',
    sub_system: '/card-images/sub-systems/SubSystemBack.png',
    skill:      '/card-images/skills/PilotDeckBack.png',
    attack:     '/card-images/attacks/PilotDeckBack.png',
    terrain:    '/card-images/terrain/TerrainBack.png',
  };

  for (const deckCard of deck.deckCards) {
    const result = getCardFromDeckCard(deckCard);
    if (!result) continue;

    const cardData: any = {
      cardNumber: result.card.cardNumber,
      name: result.card.cardName,
      quantity: deckCard.quantity,
      type: deckCard.cardType,
      imageUrl: getCardImagePath(result.card.cardNumber, 'png', deckCard.cardType),
      cardBack: cardBackMap[deckCard.cardType] ?? null,
    };

    if (deckCard.cardType === 'weapon') {
      cardData.buildPoints = (result.card as any).buildPoint || 0;
      deckData.deck.cards.weapons.push(cardData);
    } else if (deckCard.cardType === 'sub_system') {
      cardData.cost = (result.card as any).cost || 0;
      deckData.deck.cards.subSystems.push(cardData);
    } else if (deckCard.cardType === 'skill' || deckCard.cardType === 'attack') {
      cardData.cost = (result.card as any).cost || 0;
      cardData.rank = (result.card as any).rank || null;
      deckData.deck.cards.pilot.push(cardData);
    } else if (deckCard.cardType === 'terrain') {
      deckData.deck.cards.terrain.push(cardData);
    } else if (deckCard.cardType === 'extra') {
      if (!options.includeExtras) continue;
      delete cardData.cardBack;
      if ((result.card as any).doubleSided && cardData.imageUrl) {
        cardData.backImageUrl = cardData.imageUrl.replace(/(\.[^.]+)$/, 'Back$1');
      }
      if ((result.card as any).deck === 'Weapon') {
        deckData.deck.cards.weapons.push(cardData);
      } else {
        deckData.deck.cards.extras.push(cardData);
      }
    }
  }

  const rawSystems = (deck as any).weaponSystems;
  if (rawSystems) {
    let systems: any[] = [];
    try {
      systems = typeof rawSystems === 'string' ? JSON.parse(rawSystems) : (Array.isArray(rawSystems) ? rawSystems : []);
    } catch { systems = []; }
    if (systems.length > 0) {
      deckData.deck.weaponSystems = systems.map((system: any) => {
        const allIds: number[] = [system.primaryWeaponId, ...((system.subWeaponIds as any[]) ?? [])];
        const durabilities = allIds.map(wid => {
          const dc = deck.deckCards.find(d => (d as any).cardType === 'weapon' && (d as any).cardId === wid);
          if (!dc) return 0;
          const result = getCardFromDeckCard(dc);
          return (result?.card as any)?.durability ?? 0;
        });
        const cardNumber = getSystemCardNumber(system.type, durabilities);
        return {
          id: system.id,
          name: system.name,
          type: system.type,
          cardNumber,
          imageUrl: getCardImagePath(cardNumber, 'png', 'extra'),
        };
      });
    }
  }

  if (options.includeExtras) {
    const extraPaths = buildExtraImageList(deck);
    const extraRecords = options.extraRecords ?? {};

    const backPathSet = new Set(
      extraPaths.filter(p => p.replace(/^.*\//, '').replace(/\.[^.]+$/, '').endsWith('Back'))
    );

    for (const imagePath of extraPaths) {
      const filename = imagePath.replace(/^.*\//, '').replace(/\.[^.]+$/, '');
      if (filename.endsWith('Back')) continue;

      const backPath = imagePath.replace(/(\.[^.]+)$/, 'Back$1');
      const hasBack = backPathSet.has(backPath);
      const record = extraRecords[filename];

      const extraCard = {
        cardNumber: filename,
        name: record?.cardName || filename,
        type: 'extra',
        imageUrl: imagePath,
        ...(hasBack ? { backImageUrl: backPath } : {}),
        effect: record?.effect || null,
      };

      if (record?.deck === 'Weapon') {
        deckData.deck.cards.weapons.push(extraCard);
      } else {
        deckData.deck.cards.extras.push(extraCard);
      }
    }
  }

  return deckData;
}

/**
 * Export deck as JSON format
 */
export async function exportDeckAsJSON(deck: DeckWithCards, options: { includeExtras?: boolean } = {}): Promise<string> {
  let extraRecords: Record<string, any> = {};
  if (options.includeExtras) {
    try {
      const res = await fetch('/api/search/cards?cardType=extra&limit=200');
      if (res.ok) {
        const data = await res.json();
        for (const card of data.cards || []) {
          extraRecords[card.cardNumber] = card;
        }
      }
    } catch {
      // proceed without DB data
    }
  }
  const data = buildDeckExportData(deck, { ...options, extraRecords });
  return JSON.stringify(data, null, 2);
}

/**
 * Export deck as CSV format
 */
export function exportDeckAsCSV(deck: DeckWithCards): string {
  const rows: string[][] = [];
  
  // Header
  rows.push(['Card Number', 'Card Name', 'Type', 'Quantity', 'Build Points', 'Rank', 'Category']);
  
  // Process each card
  for (const deckCard of deck.deckCards) {
    const result = getCardFromDeckCard(deckCard);
    if (!result) continue;
    
    const row = [
      result.card.cardNumber,
      result.card.cardName,
      deckCard.cardType,
      deckCard.quantity.toString(),
      '', // Build points
      '', // Rank
      '' // Category
    ];
    
    // Add type-specific data
    if (deckCard.cardType === 'weapon') {
      row[4] = ((result.card as any).buildPoint || 0).toString();
      row[6] = 'Weapons Deck';
    } else if (deckCard.cardType === 'sub_system') {
      row[4] = ((result.card as any).cost || 0).toString();
      row[6] = 'Weapons Deck';
    } else if (deckCard.cardType === 'skill') {
      row[4] = ((result.card as any).cost || 0).toString();
      row[5] = (result.card as any).rank || '';
      row[6] = 'Pilot Deck';
    } else if (deckCard.cardType === 'attack') {
      row[4] = ((result.card as any).cost || 0).toString();
      row[5] = (result.card as any).rank || '';
      row[6] = 'Pilot Deck';
    } else if (deckCard.cardType === 'terrain') {
      row[4] = '0';
      row[6] = 'Terrain';
    }
    
    rows.push(row);
  }
  
  // Convert to CSV string
  return rows.map(row => 
    row.map(cell => {
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
        return '"' + cell.replace(/"/g, '""') + '"';
      }
      return cell;
    }).join(',')
  ).join('\n');
}

/**
 * Trigger browser download of text content
 */
export function downloadTextFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export and download deck as text file
 */
export function downloadDeckAsText(deck: DeckWithCards): void {
  const content = exportDeckAsText(deck);
  const filename = `${deck.title.replace(/[^a-z0-9]/gi, '_')}_deck.txt`;
  downloadTextFile(content, filename, 'text/plain');
}

/**
 * Export and download deck as JSON file
 */
export async function downloadDeckAsJSON(deck: DeckWithCards, options: { includeExtras?: boolean } = {}): Promise<void> {
  const content = await exportDeckAsJSON(deck, options);
  const filename = `${deck.title.replace(/[^a-z0-9]/gi, '_')}_deck.json`;
  downloadTextFile(content, filename, 'application/json');
}

/**
 * Export and download deck as CSV file
 */
export function downloadDeckAsCSV(deck: DeckWithCards): void {
  const content = exportDeckAsCSV(deck);
  const filename = `${deck.title.replace(/[^a-z0-9]/gi, '_')}_deck.csv`;
  downloadTextFile(content, filename, 'text/csv');
}

// Extras included in every PDF regardless of deck contents.
// X12-* and X17-* are excluded (not yet part of supported systems).
// X2, X8, X9, X14-*, X15, X16, X21 are handled separately below.
// Tokens and board images are excluded.
const BASE_EXTRAS = [
  'X1', 'X1Back',
  'X3', 'X3Back',
  'X4', 'X4Back',
  'X5', 'X5Back',
  'X6',
  'X7', 'X7Back',
  'X10', 'X10Back',
  'X11',
  'X13',
  'X18',
  'X19',
  'X20',
].map(name => `/card-images/extras/${name}.png`);

export function buildExtraImageList(deck: DeckWithCards): string[] {
  const cardNumbers = new Set(
    deck.deckCards.map(dc => {
      const result = getCardFromDeckCard(dc);
      return result?.card.cardNumber || dc.cardNumber;
    })
  );

  const extras: string[] = [...BASE_EXTRAS];

  // Always two copies of X2
  extras.push('/card-images/extras/X2.png', '/card-images/extras/X2.png');

  // Pilot level reference card — X14-{pilotRank}
  extras.push(`/card-images/extras/X14-${deck.pilotRank}.png`);

  // Weapon-linked tokens/accessories
  if (cardNumbers.has('C052')) extras.push('/card-images/extras/X15.png');
  if (cardNumbers.has('C053')) extras.push('/card-images/extras/X16.png');
  if (cardNumbers.has('B055')) extras.push('/card-images/extras/X9.png');
  if (cardNumbers.has('C055')) extras.push('/card-images/extras/X21.png');

  // Supply Drop — triggered by skill B182 OR sub-system C153
  if (cardNumbers.has('B182') || cardNumbers.has('C153')) {
    extras.push('/card-images/extras/X8.png');
  }

  return extras;
}

export async function exportDeckAsPDF(deck: DeckWithCards, options: { includeExtras?: boolean } = {}): Promise<void> {
  const { jsPDF } = await import('jspdf');

  // Layout constants (inches)
  const PAGE_W = 8.5;
  const PAGE_H = 11;
  const MARGIN = 0.25;
  const CARD_W = 2.5;
  const CARD_H = 3.5;
  const COLS = 3;
  const GUTTER_X = 0;
  // Row gutter is 0: 3 * 3.5 = 10.5 = PAGE_H - 2 * MARGIN exactly

  const doc = new jsPDF({ unit: 'in', format: 'letter', orientation: 'portrait' });

  // Expand cards by quantity
  const flatCards: { cardNumber: string; cardType: string; cardName: string }[] = [];
  for (const dc of deck.deckCards) {
    const result = getCardFromDeckCard(dc);
    // Use the card number from the relation — dc.cardNumber may be "" for terrain cards
    const cardNumber = result?.card.cardNumber || dc.cardNumber;
    const cardName = result?.card.cardName || dc.cardNumber;
    for (let i = 0; i < dc.quantity; i++) {
      flatCards.push({ cardNumber, cardType: dc.cardType, cardName });
    }
  }

  // Add one image card per weapon system
  const rawSystemsForPdf = (deck as any).weaponSystems;
  if (rawSystemsForPdf) {
    let systems: any[] = [];
    try {
      systems = typeof rawSystemsForPdf === 'string' ? JSON.parse(rawSystemsForPdf) : (Array.isArray(rawSystemsForPdf) ? rawSystemsForPdf : []);
    } catch { systems = []; }
    for (const system of systems) {
      const allIds: number[] = [system.primaryWeaponId, ...((system.subWeaponIds as any[]) ?? [])];
      const durabilities = allIds.map(wid => {
        const dc = deck.deckCards.find(d => (d as any).cardType === 'weapon' && (d as any).cardId === wid);
        if (!dc) return 0;
        const result = getCardFromDeckCard(dc);
        return (result?.card as any)?.durability ?? 0;
      });
      const cardNumber = getSystemCardNumber(system.type, durabilities);
      flatCards.push({ cardNumber, cardType: 'extra', cardName: system.name });
    }
  }

  if (flatCards.length === 0) {
    throw new Error('No cards to export — add some cards to your deck first.');
  }

  // Pre-load unique card images in parallel; key by "cardNumber:cardType" for dual-type cards
  const uniqueCards = Array.from(
    new Map(flatCards.map(c => [`${c.cardNumber}:${c.cardType}`, c])).values()
  );
  const imageCache = new Map<string, CardImageData | null>();
  await Promise.all(uniqueCards.map(async ({ cardNumber: cn, cardType: ct }) => {
    let data = await loadImageData(getCardImagePath(cn, 'webp', ct));
    if (!data) data = await loadImageData(getCardImagePath(cn, 'png', ct));
    if (!data) data = await loadImageData(getCardImagePath(cn, 'jpg', ct));
    imageCache.set(`${cn}:${ct}`, data);
  }));

  function drawCropMarks(cx: number, cy: number): void {
    const GAP = 0.05;
    const LEN = 0.1;
    doc.setDrawColor('#999999');
    doc.setLineWidth(0.005);
    // Top-left
    doc.line(cx - GAP - LEN, cy, cx - GAP, cy);
    doc.line(cx, cy - GAP - LEN, cx, cy - GAP);
    // Top-right
    doc.line(cx + CARD_W + GAP, cy, cx + CARD_W + GAP + LEN, cy);
    doc.line(cx + CARD_W, cy - GAP - LEN, cx + CARD_W, cy - GAP);
    // Bottom-left
    doc.line(cx - GAP - LEN, cy + CARD_H, cx - GAP, cy + CARD_H);
    doc.line(cx, cy + CARD_H + GAP, cx, cy + CARD_H + GAP + LEN);
    // Bottom-right
    doc.line(cx + CARD_W + GAP, cy + CARD_H, cx + CARD_W + GAP + LEN, cy + CARD_H);
    doc.line(cx + CARD_W, cy + CARD_H + GAP, cx + CARD_W, cy + CARD_H + GAP + LEN);
  }

  let isFirstPage = true;
  for (let i = 0; i < flatCards.length; i++) {
    const posOnPage = i % (COLS * 3);
    if (posOnPage === 0 && !isFirstPage) doc.addPage();
    isFirstPage = false;

    const col = posOnPage % COLS;
    const row = Math.floor(posOnPage / COLS);
    const cx = MARGIN + col * (CARD_W + GUTTER_X);
    const cy = MARGIN + row * CARD_H;

    drawCropMarks(cx, cy);

    const imgData: CardImageData | null | undefined = imageCache.get(`${flatCards[i].cardNumber}:${flatCards[i].cardType}`);
    if (imgData) {
      // Contain: scale to fit CARD_W x CARD_H, preserving aspect ratio
      const aspectImg = imgData.width / imgData.height;
      const aspectCell = CARD_W / CARD_H;
      let drawW = CARD_W;
      let drawH = CARD_H;
      let offsetX = 0;
      let offsetY = 0;
      if (aspectImg > aspectCell) {
        drawH = CARD_W / aspectImg;
        offsetY = (CARD_H - drawH) / 2;
      } else {
        drawW = CARD_H * aspectImg;
        offsetX = (CARD_W - drawW) / 2;
      }
      doc.addImage(imgData.dataUrl, 'JPEG', cx + offsetX, cy + offsetY, drawW, drawH);
    } else {
      doc.setFontSize(7);
      doc.setTextColor('#999999');
      doc.text(flatCards[i].cardNumber, cx + CARD_W / 2, cy + CARD_H / 2, { align: 'center' });
      doc.setTextColor('#000000');
    }
  }

  // Extras section
  if (options.includeExtras) {
    const extraPaths = buildExtraImageList(deck);

    if (extraPaths.length > 0) {
      // Pre-load all extra images in parallel
      const extraCache = new Map<string, CardImageData | null>();
      await Promise.all(extraPaths.map(async (src) => {
        extraCache.set(src, await loadImageData(src));
      }));

      for (let i = 0; i < extraPaths.length; i++) {
        const posOnPage = i % (COLS * 3);
        if (posOnPage === 0) {
          doc.addPage();
        }

        const col = posOnPage % COLS;
        const row = Math.floor(posOnPage / COLS);
        const cx = MARGIN + col * (CARD_W + GUTTER_X);
        const cy = MARGIN + row * CARD_H;

        drawCropMarks(cx, cy);

        const imgData = extraCache.get(extraPaths[i]);
        if (imgData) {
          const aspectImg = imgData.width / imgData.height;
          const aspectCell = CARD_W / CARD_H;
          let drawW = CARD_W;
          let drawH = CARD_H;
          let offsetX = 0;
          let offsetY = 0;
          if (aspectImg > aspectCell) {
            drawH = CARD_W / aspectImg;
            offsetY = (CARD_H - drawH) / 2;
          } else {
            drawW = CARD_H * aspectImg;
            offsetX = (CARD_W - drawW) / 2;
          }
          doc.addImage(imgData.dataUrl, 'JPEG', cx + offsetX, cy + offsetY, drawW, drawH);
        }
      }

    }
  }

  // Reference page
  doc.addPage();

  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor('#000000');
  doc.text(deck.title, PAGE_W / 2, MARGIN + 0.3, { align: 'center' });

  // Subtitle row: Pilot Rank + Build Points + legal status
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor('#444444');
  doc.text(
    `Pilot Rank ${deck.pilotRank}  •  ${deck.totalBuildPoints} / 750 BP  •  ${deck.isLegal ? '✓ Legal' : '✗ Invalid'}`,
    PAGE_W / 2,
    MARGIN + 0.55,
    { align: 'center' }
  );

  let lineY: number;
  if (deck.description) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor('#555555');
    const descLines = doc.splitTextToSize(deck.description, PAGE_W - 2 * MARGIN) as string[];
    doc.text(descLines, MARGIN, MARGIN + 0.8);
    lineY = MARGIN + 0.8 + descLines.length * 0.14 + 0.1;
  } else {
    lineY = MARGIN + 0.75;
  }

  // Helper: draw a thin horizontal rule and a bold section header; returns new lineY
  function drawSectionHeader(title: string, count: number, y: number): number {
    if (y > PAGE_H - MARGIN - 0.5) { doc.addPage(); y = MARGIN + 0.3; }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.008);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += 0.18;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor('#000000');
    doc.text(`${title}  (${count})`, MARGIN, y);
    y += 0.24;
    return y;
  }

  // Helper: draw one card line with dot leaders; returns new lineY
  function drawCardLine(qty: number, name: string, cardNumber: string, costLabel: string, y: number): number {
    if (y > PAGE_H - MARGIN) { doc.addPage(); y = MARGIN + 0.3; }
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor('#222222');
    const leftText = `  ${qty}×  ${name}`;
    const rightText = costLabel ? `${costLabel}  [${cardNumber}]` : `[${cardNumber}]`;
    const leftW = doc.getTextWidth(leftText);
    const rightW = doc.getTextWidth(rightText);
    const availWidth = (PAGE_W - 2 * MARGIN) - leftW - rightW - 0.1;
    const dotW = doc.getTextWidth('.');
    const dotCount = Math.max(3, Math.floor(availWidth / dotW));
    const dotStr = '.'.repeat(dotCount);
    doc.text(leftText, MARGIN, y);
    doc.setTextColor('#aaaaaa');
    doc.text(dotStr, MARGIN + leftW + 0.05, y);
    doc.setTextColor('#222222');
    doc.text(rightText, PAGE_W - MARGIN, y, { align: 'right' });
    return y + 0.18;
  }

  // Group cards into sections
  const pilotCards = deck.deckCards.filter(dc => dc.cardType === 'skill' || dc.cardType === 'attack');
  const weaponCards = deck.deckCards.filter(dc => dc.cardType === 'weapon');
  const subSystemCards = deck.deckCards.filter(dc => dc.cardType === 'sub_system');
  const terrainCards = deck.deckCards.filter(dc => dc.cardType === 'terrain');

  const pilotCount = pilotCards.reduce((s, dc) => s + dc.quantity, 0);
  const weaponsCount = weaponCards.reduce((s, dc) => s + dc.quantity, 0);
  const subSysCount = subSystemCards.reduce((s, dc) => s + dc.quantity, 0);

  if (pilotCount > 0) {
    lineY = drawSectionHeader('PILOT DECK', pilotCount, lineY);
    for (const dc of pilotCards) {
      const result = getCardFromDeckCard(dc);
      if (!result) continue;
      const cost = (result.card as any).cost || 0;
      const rank = (result.card as any).rank;
      const label: string = rank ? String(rank) : cost > 0 ? `${cost} BP` : '';
      lineY = drawCardLine(dc.quantity, result.card.cardName, result.card.cardNumber, label, lineY);
    }
    lineY += 0.1;
  }

  if (weaponsCount > 0) {
    lineY = drawSectionHeader('WEAPONS DECK', weaponsCount, lineY);

    const parsedSystems = parseWeaponSystems(deck.weaponSystems as any);

    // Nested compound IDs (rendered within their parent variable, not standalone)
    const nestedCompoundIdSet = new Set<string>(
      parsedSystems.flatMap((s: any) => s.nestedCompoundIds ?? [])
    );

    // All weapon card IDs claimed by any system (including nested compound weapons)
    const systemWeaponIdSet = new Set<number>(
      parsedSystems.flatMap((s: any) => {
        const direct = [s.primaryWeaponId, ...(s.subWeaponIds ?? [])].map(Number).filter(Boolean);
        const nested = (s.nestedCompoundIds ?? []).flatMap((cid: string) => {
          const cs = parsedSystems.find((ps: any) => ps.id === cid);
          return cs ? [cs.primaryWeaponId, ...(cs.subWeaponIds ?? [])].map(Number).filter(Boolean) : [];
        });
        return [...direct, ...nested];
      })
    );

    // Helper: draw a weapon sub-row with dot leaders; returns new lineY
    function drawWeaponSubLine(prefix: string, name: string, cardNumber: string, bp: number, y: number): number {
      if (y > PAGE_H - MARGIN) { doc.addPage(); y = MARGIN + 0.3; }
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor('#333333');
      const label = bp > 0 ? `${bp} BP` : '';
      const leftText = `${prefix}${name}`;
      const rightText = label ? `${label}  [${cardNumber}]` : `[${cardNumber}]`;
      const leftW = doc.getTextWidth(leftText);
      const rightW = doc.getTextWidth(rightText);
      const dotCount = Math.max(3, Math.floor(((PAGE_W - 2 * MARGIN) - leftW - rightW - 0.1) / doc.getTextWidth('.')));
      doc.text(leftText, MARGIN, y);
      doc.setTextColor('#aaaaaa');
      doc.text('.'.repeat(dotCount), MARGIN + leftW + 0.05, y);
      doc.setTextColor('#333333');
      doc.text(rightText, PAGE_W - MARGIN, y, { align: 'right' });
      return y + 0.17;
    }

    // Standalone weapons (not part of any system)
    for (const dc of weaponCards.filter(dc => !systemWeaponIdSet.has(dc.cardId))) {
      const result = getCardFromDeckCard(dc);
      if (!result) continue;
      const bp = (result.card as any).buildPoint || (result.card as any).cost || 0;
      const label: string = bp > 0 ? `${bp} BP` : '';
      lineY = drawCardLine(dc.quantity, result.card.cardName, result.card.cardNumber, label, lineY);
    }

    for (const system of parsedSystems) {
      // Skip nested compounds — rendered within their parent variable
      if (system.type === 'compound' && nestedCompoundIdSet.has(system.id)) continue;

      const primaryId = Number(system.primaryWeaponId);
      const subIds: number[] = (system.subWeaponIds ?? []).map(Number);
      const nestedCompounds: any[] = (system.nestedCompoundIds ?? [])
        .map((cid: string) => parsedSystems.find((ps: any) => ps.id === cid))
        .filter(Boolean);

      // Standalone weapon slots (variable: primaryId + subIds; compound: all weapons)
      const standaloneIds = system.type === 'variable'
        ? [primaryId, ...subIds].filter(id => id !== 0)
        : [primaryId, ...subIds];

      const standaloneSlots = standaloneIds.map(id => {
        const dc = weaponCards.find(dc => dc.cardId === id);
        const r = dc ? getCardFromDeckCard(dc) : null;
        return { id, baseCost: r ? ((r.card as any).buildPoint || 0) : 0, result: r };
      });

      // For variable: also compute nested compound slots for discount calculation
      const compoundSlots = nestedCompounds.map((cs: any) => {
        const csWeapons = [cs.primaryWeaponId, ...(cs.subWeaponIds ?? [])].map((id: number) => {
          const dc = weaponCards.find(w => w.cardId === id);
          const r = dc ? getCardFromDeckCard(dc) : null;
          return { id, baseCost: r ? ((r.card as any).buildPoint || 0) : 0 };
        });
        return { id: Number(cs.primaryWeaponId), baseCost: effectiveSystemBP(cs, csWeapons), cs, csWeapons };
      });

      // All slots as WeaponForBP for variable discount calculation
      const allVariableSlots = [
        ...standaloneSlots.map(s => ({ id: s.id, baseCost: s.baseCost })),
        ...compoundSlots.map(s => ({ id: s.id, baseCost: s.baseCost })),
      ];

      // Total system BP
      let totalSystemBP = 0;
      if (system.type === 'compound') {
        totalSystemBP = standaloneSlots.reduce((sum, w) =>
          sum + (w.id === primaryId ? w.baseCost : compoundSubWeaponCost(w.baseCost)), 0);
      } else {
        totalSystemBP = standaloneSlots.reduce((sum, w) =>
          sum + (w.baseCost - variableSubWeaponDiscount(w.id, allVariableSlots)), 0);
        totalSystemBP += compoundSlots.reduce((sum, s) =>
          sum + (s.baseCost - variableSubWeaponDiscount(s.id, allVariableSlots)), 0);
      }

      // System header
      if (lineY > PAGE_H - MARGIN) { doc.addPage(); lineY = MARGIN + 0.3; }
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor('#5b21b6');
      const typeLabel = system.type === 'compound' ? '[Compound]' : '[Variable]';
      doc.text(`  ${typeLabel} ${system.name ?? ''}  —  ${totalSystemBP} BP`, MARGIN, lineY);
      doc.setTextColor('#000000');
      lineY += 0.2;

      if (system.type === 'compound') {
        for (const { id, baseCost, result } of standaloneSlots) {
          if (!result) continue;
          const effectiveBP = id === primaryId ? baseCost : compoundSubWeaponCost(baseCost);
          lineY = drawWeaponSubLine(`    ${id === primaryId ? '* ' : '> '}`, result.card.cardName, result.card.cardNumber, effectiveBP, lineY);
        }
      } else {
        // Variable: standalone weapons
        for (const { id, baseCost, result } of standaloneSlots) {
          if (!result) continue;
          const effectiveBP = baseCost - variableSubWeaponDiscount(id, allVariableSlots);
          lineY = drawWeaponSubLine('    > ', result.card.cardName, result.card.cardNumber, effectiveBP, lineY);
        }
        // Variable: nested compound systems
        for (const { baseCost, cs, csWeapons } of compoundSlots) {
          const csPrimary = Number(cs.primaryWeaponId);
          const csSubs: number[] = (cs.subWeaponIds ?? []).map(Number);
          const compoundDiscount = variableSubWeaponDiscount(csPrimary, allVariableSlots);
          const compoundEffectiveBP = baseCost - compoundDiscount;

          if (lineY > PAGE_H - MARGIN) { doc.addPage(); lineY = MARGIN + 0.3; }
          doc.setFontSize(8.5);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor('#5b21b6');
          doc.text(`    [Compound] ${cs.name}  —  ${compoundEffectiveBP} BP`, MARGIN, lineY);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor('#000000');
          lineY += 0.18;

          for (const { id, baseCost: wBP } of csWeapons) {
            const dc = weaponCards.find(dc => dc.cardId === id);
            const result = dc ? getCardFromDeckCard(dc) : null;
            if (!result) continue;
            const isPrimary = id === csPrimary;
            const effectiveBP = isPrimary ? wBP : compoundSubWeaponCost(wBP);
            lineY = drawWeaponSubLine(`      ${isPrimary ? '* ' : '> '}`, result.card.cardName, result.card.cardNumber, effectiveBP, lineY);
          }
        }
      }
      lineY += 0.06;
    }

    lineY += 0.1;
  }

  if (subSysCount > 0) {
    lineY = drawSectionHeader('SUB-SYSTEMS', subSysCount, lineY);
    for (const dc of subSystemCards) {
      const result = getCardFromDeckCard(dc);
      if (!result) continue;
      const cost = (result.card as any).cost || 0;
      const label: string = cost > 0 ? `${cost} BP` : '';
      lineY = drawCardLine(dc.quantity, result.card.cardName, result.card.cardNumber, label, lineY);
    }
    lineY += 0.1;
  }

  // Support Units Section
  const suSlots = (deck.supportUnitSlots ?? []).filter(s => s.loadout.length > 0);
  if (suSlots.length > 0) {
    lineY = drawSectionHeader('SUPPORT UNITS', suSlots.length, lineY);

    // Count how many populated slots share each cardNumber (for #N suffix)
    const suSlotCounts = suSlots.reduce<Record<string, number>>((acc, s) => {
      acc[s.cardNumber] = (acc[s.cardNumber] ?? 0) + 1;
      return acc;
    }, {});

    for (const slot of suSlots) {
      // Resolve support unit card name
      const suDeckCard = deck.deckCards.find(
        dc => dc.cardType === 'sub_system' && dc.cardNumber === slot.cardNumber
      );
      const suResult = suDeckCard ? getCardFromDeckCard(suDeckCard) : null;
      const suName = suResult?.card.cardName ?? slot.cardNumber;
      const hasMultiple = (suSlotCounts[slot.cardNumber] ?? 1) > 1;
      const slotHeading = hasMultiple ? `${suName} #${slot.slotIndex + 1}` : suName;

      // Slot sub-heading (bold, not a dot-leader row)
      if (lineY > PAGE_H - MARGIN) { doc.addPage(); lineY = MARGIN + 0.3; }
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor('#222222');
      doc.text(`  ${slotHeading}`, MARGIN, lineY);
      doc.setFont('helvetica', 'normal');
      lineY += 0.18;

      // Loadout item rows
      for (const lc of slot.loadout) {
        const lcDeckCard = deck.deckCards.find(
          dc => dc.cardType === lc.cardType && dc.cardId === lc.cardId
        );
        const lcResult = lcDeckCard ? getCardFromDeckCard(lcDeckCard) : null;
        if (!lcResult) continue;
        const cost = (lcResult.card as any).buildPoint ?? (lcResult.card as any).cost ?? 0;
        const costLabel = cost > 0 ? `${cost} BP` : '';
        lineY = drawCardLine(lc.quantity, lcResult.card.cardName, lcResult.card.cardNumber, costLabel, lineY);
      }
      lineY += 0.06;
    }
    lineY += 0.1;
  }

  if (terrainCards.length > 0) {
    lineY = drawSectionHeader('TERRAIN', terrainCards.length, lineY);
    for (const dc of terrainCards) {
      const result = getCardFromDeckCard(dc);
      if (!result) continue;
      lineY = drawCardLine(dc.quantity, result.card.cardName, result.card.cardNumber, '', lineY);
    }
  }

  const safeName = deck.title.replace(/[^a-z0-9]/gi, '_');
  doc.save(`${safeName}_print-and-play.pdf`);
}

/**
 * Export deck as a ZIP of card images.
 * First copy: XXXX.jpg, additional copies: XXXX-1.jpg, XXXX-2.jpg, etc.
 */
export async function exportDeckAsImagesZip(deck: DeckWithCards, options: { includeExtras?: boolean } = {}): Promise<void> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();

  // Expand cards by quantity and build filenames
  const entries: { cardNumber: string; cardType: string; filename: string }[] = [];
  for (const dc of deck.deckCards) {
    const result = getCardFromDeckCard(dc);
    const cardNumber = result?.card.cardNumber || dc.cardNumber;
    for (let i = 0; i < dc.quantity; i++) {
      const filename = i === 0 ? `${cardNumber}.jpg` : `${cardNumber}-${i}.jpg`;
      entries.push({ cardNumber, cardType: dc.cardType, filename });
    }
  }

  if (entries.length === 0) {
    throw new Error('No cards to export.');
  }

  // Fetch unique images once, reuse for duplicates; key by "cardNumber:cardType" for dual-type cards
  const imageCache = new Map<string, ArrayBuffer | null>();
  const uniqueEntries = Array.from(
    new Map(entries.map(e => [`${e.cardNumber}:${e.cardType}`, e])).values()
  );

  await Promise.all(uniqueEntries.map(async ({ cardNumber: cn, cardType: ct }) => {
    const formats = ['png', 'jpg', 'webp'] as const;
    for (const fmt of formats) {
      try {
        const res = await fetch(getCardImagePath(cn, fmt, ct));
        if (res.ok) {
          imageCache.set(`${cn}:${ct}`, await res.arrayBuffer());
          return;
        }
      } catch {
        // try next format
      }
    }
    imageCache.set(`${cn}:${ct}`, null);
  }));

  for (const { cardNumber, cardType, filename } of entries) {
    const buf = imageCache.get(`${cardNumber}:${cardType}`);
    if (buf) {
      zip.file(filename, buf);
    }
  }

  // Add extras images when requested
  if (options.includeExtras) {
    const extraPaths = buildExtraImageList(deck);
    const extraCache = new Map<string, ArrayBuffer | null>();

    await Promise.all(extraPaths.map(async (src) => {
      if (extraCache.has(src)) return;
      try {
        const res = await fetch(src);
        extraCache.set(src, res.ok ? await res.arrayBuffer() : null);
      } catch {
        extraCache.set(src, null);
      }
    }));

    // Track duplicates for deduplication naming (same path may appear more than once, e.g. X2)
    const seen = new Map<string, number>();
    for (const src of extraPaths) {
      const buf = extraCache.get(src);
      if (!buf) continue;
      const base = src.replace(/^.*\//, '');
      const count = seen.get(src) ?? 0;
      seen.set(src, count + 1);
      const filename = count === 0 ? base : base.replace(/(\.[^.]+)$/, `-${count}$1`);
      zip.file(filename, buf);
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${deck.title.replace(/[^a-z0-9]/gi, '_')}_card-images.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
