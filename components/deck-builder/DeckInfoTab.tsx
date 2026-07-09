// components/deck-builder/DeckInfoTab.tsx
import React, { useMemo } from 'react';
import { IClientDeckCard } from '../../lib/clientDeckValidation';
import { IWeapon, IAttack, WeaponSystem, SupportUnitSlotState } from '../../interfaces/app.interface';

type DeckCard = IClientDeckCard & { cardId: number; cardNumber: string; systemId?: string };

interface DeckInfoTabProps {
  deckTitle: string;
  setDeckTitle: (title: string) => void;
  deckDescription: string;
  setDeckDescription: (desc: string) => void;
  coverImageUrl: string | null;
  isCoverUploading: boolean;
  coverImageError: string | null;
  loadedDeckId: string | null;
  onCoverArtUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCoverArtRemove: () => void;
  deckCards: DeckCard[];
  weaponSystems: WeaponSystem[];
  supportUnitSlots: SupportUnitSlotState[];
}

export function DeckInfoTab({
  deckTitle, setDeckTitle, deckDescription, setDeckDescription,
  coverImageUrl, isCoverUploading, coverImageError, loadedDeckId,
  onCoverArtUpload, onCoverArtRemove, deckCards, weaponSystems, supportUnitSlots = [],
}: DeckInfoTabProps) {
  const attributeBreakdown = useMemo(() => {
    const weapons = { Beam: 0, Heat: 0, Solid: 0, Other: 0 };
    const attacks: Record<string, number> = {};
    deckCards.forEach(dc => {
      if (dc.cardType === 'weapon') {
        const attr = (dc.card as IWeapon).attribute as string | undefined;
        if (attr === 'Beam') weapons.Beam++;
        else if (attr === 'Heat') weapons.Heat++;
        else if (attr === 'Solid') weapons.Solid++;
        else weapons.Other++;
      } else if (dc.cardType === 'attack') {
        const attr = (dc.card as IAttack).attribute ?? 'Other';
        attacks[attr] = (attacks[attr] ?? 0) + 1;
      }
    });
    return { weapons, attacks };
  }, [deckCards]);

  const pilotCards = deckCards.filter(dc => dc.cardType === 'skill' || dc.cardType === 'attack');
  const weaponCards = deckCards.filter(dc => dc.cardType === 'weapon');
  const subSystemCards = deckCards.filter(dc => dc.cardType === 'sub_system');

  const weaponIdsInSystems = new Set(weaponSystems.flatMap(s => [s.primaryWeaponId, ...s.subWeaponIds]));

  // O(1) lookups instead of re-scanning deckCards per system/slot/loadout-card per render.
  const subSystemByCardNumber = useMemo(() => {
    const m = new Map<string, DeckCard>();
    for (const dc of deckCards) if (dc.cardType === 'sub_system') m.set(dc.cardNumber, dc);
    return m;
  }, [deckCards]);

  const deckCardByTypeAndId = useMemo(() => {
    const m = new Map<string, DeckCard>();
    for (const dc of deckCards) m.set(`${dc.cardType}-${dc.cardId}`, dc);
    return m;
  }, [deckCards]);

  // Determine whether any slot cardNumber appears more than once (multiple SU copies)
  const suSlotCounts = supportUnitSlots.reduce<Record<string, number>>((acc, slot) => {
    acc[slot.cardNumber] = (acc[slot.cardNumber] ?? 0) + 1;
    return acc;
  }, {});

  // Cards assigned as SU slot loadout items (exclude from regular Weapons/Sub-Systems sections)
  const suSlotCardNumbers = new Set(supportUnitSlots.flatMap(slot => slot.loadout.map(lc => lc.cardId)));
  // Card numbers of the support units themselves (their slot appears under Sub-Units heading)
  const suCardNumbers = new Set(supportUnitSlots.map(slot => slot.cardNumber));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Column 1 - Deck metadata */}
      <div className="space-y-6">
        <div className="bg-cs-panel p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Deck Info</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2">Deck Name</label>
              <input type="text" value={deckTitle} onChange={(e) => setDeckTitle(e.target.value)} className="w-full border rounded px-3 py-2 bg-cs-surface text-cs-fg" placeholder="My Awesome Deck" />
            </div>
            <div>
              <label className="block text-sm font-bold mb-2">Description</label>
              <textarea value={deckDescription} onChange={(e) => setDeckDescription(e.target.value)} className="w-full border rounded px-3 py-2 bg-cs-surface text-cs-fg" rows={3} placeholder="Deck strategy and notes..." />
            </div>
          </div>
        </div>
        <div className="bg-cs-panel p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Cover Art</h2>
          {!loadedDeckId ? (
            <p className="text-sm text-cs-dim">Save your deck first to add cover art.</p>
          ) : (
            <>
              <div
                className="relative border-2 border-dashed border-cs-border rounded-lg overflow-hidden cursor-pointer hover:border-primary transition-colors"
                style={{ height: '160px' }}
                onClick={() => document.getElementById('cover-art-input')?.click()}
              >
                {coverImageUrl ? (
                  <img src={coverImageUrl} alt="Deck cover art" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-cs-dim select-none">
                    <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm">{isCoverUploading ? 'Uploading…' : 'Click to upload cover art'}</p>
                    <p className="text-xs mt-1">JPG or PNG, max 2 MB</p>
                  </div>
                )}
              </div>
              <input id="cover-art-input" type="file" accept="image/jpeg,image/png" className="hidden" onChange={onCoverArtUpload} />
              {coverImageUrl && <button type="button" className="mt-2 text-sm text-red-600 hover:text-red-700" onClick={onCoverArtRemove}>Remove cover art</button>}
              {coverImageError && <p className="mt-2 text-sm text-red-600">{coverImageError}</p>}
            </>
          )}
        </div>
      </div>

      {/* Column 2 - Attribute breakdown */}
      <div className="bg-cs-surface p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Attribute Breakdown</h2>
        <h3 className="font-semibold text-sm text-cs-ghost mb-2 uppercase tracking-wide">Weapons by Attribute</h3>
        <table className="w-full text-sm mb-6">
          <tbody>
            {Object.entries(attributeBreakdown.weapons).map(([attr, count]) => (
              <tr key={attr} className="border-b last:border-b-0">
                <td className="py-1.5 font-medium">{attr}</td>
                <td className="py-1.5 text-right font-bold">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3 className="font-semibold text-sm text-cs-ghost mb-2 uppercase tracking-wide">Attacks by Attribute</h3>
        {Object.keys(attributeBreakdown.attacks).length === 0 ? (
          <p className="text-sm text-cs-dim italic">No attacks in deck</p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {Object.entries(attributeBreakdown.attacks).map(([cat, count]) => (
                <tr key={cat} className="border-b last:border-b-0">
                  <td className="py-1.5 font-medium">{cat}</td>
                  <td className="py-1.5 text-right font-bold">{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Column 3 - Read-only card list */}
      <div className="bg-cs-surface p-6 rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Card List</h2>

        {weaponSystems.length > 0 && (
          <section className="mb-4">
            <h3 className="font-semibold text-sm text-cs-dim uppercase tracking-wide mb-2">Weapon Systems</h3>
            {weaponSystems.map(system => {
              const allIds = [system.primaryWeaponId, ...system.subWeaponIds];
              const allIdsSet = new Set(allIds);
              const systemWeaponCards = deckCards.filter(dc => dc.cardType === 'weapon' && allIdsSet.has(dc.cardId));
              return (
                <div key={system.id} className="mb-2 p-2 bg-cs-surface rounded border border-cs-border">
                  <div className="font-medium text-sm">{system.name} <span className="text-xs text-primary">({system.type})</span></div>
                  {systemWeaponCards.map(dc => (
                    <div key={dc.cardId} className="text-xs text-cs-ghost ml-3">#{dc.cardNumber} {dc.card.cardName}</div>
                  ))}
                </div>
              );
            })}
          </section>
        )}

        {supportUnitSlots.length > 0 && (
          <section className="mb-4">
            <h3 className="font-semibold text-sm text-cs-dim uppercase tracking-wide mb-2">Sub-Units</h3>
            {supportUnitSlots.map((slot, i) => {
              const suCard = subSystemByCardNumber.get(slot.cardNumber);
              const suName = suCard?.card.cardName ?? slot.cardNumber;
              const hasMultiple = (suSlotCounts[slot.cardNumber] ?? 1) > 1;
              const heading = hasMultiple ? `${suName} #${slot.slotIndex + 1}` : suName;
              return (
                <div key={`${slot.cardNumber}-${slot.slotIndex}`} className="mb-2 p-2 bg-cs-surface rounded border border-cs-border">
                  <div className="font-medium text-sm">{heading}</div>
                  {slot.loadout.length === 0 ? (
                    <div className="text-xs text-cs-dim italic ml-3">No loadout assigned</div>
                  ) : (
                    slot.loadout.map((lc, j) => {
                      const dc = deckCardByTypeAndId.get(`${lc.cardType}-${lc.cardId}`);
                      const name = dc?.card.cardName ?? `#${lc.cardId}`;
                      const cost = (dc?.card as any)?.buildPoint ?? (dc?.card as any)?.cost ?? 0;
                      return (
                        <div key={`${lc.cardType}-${lc.cardId}`} className="text-xs text-cs-ghost ml-3">
                          #{dc?.cardNumber ?? lc.cardId} {name}{cost > 0 ? ` — ${cost} BP` : ''}
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })}
          </section>
        )}

        {[
          { label: 'Pilot Deck', cards: pilotCards },
          { label: 'Weapons Deck', cards: weaponCards.filter(dc => !weaponIdsInSystems.has(dc.cardId) && !suSlotCardNumbers.has(dc.cardId)) },
          { label: 'Sub-Systems', cards: subSystemCards.filter(dc => !suCardNumbers.has(dc.cardNumber) && !suSlotCardNumbers.has(dc.cardId)) },
        ].map(({ label, cards }) => cards.length > 0 && (
          <section key={label} className="mb-4">
            <h3 className="font-semibold text-sm text-cs-dim uppercase tracking-wide mb-2">{label}</h3>
            {cards.map((dc, i) => (
              <div key={`${dc.cardType}-${dc.cardId}-${i}`} className="text-sm py-0.5 text-cs-ghost">
                #{dc.cardNumber} {dc.card.cardName} {dc.quantity > 1 ? `×${dc.quantity}` : ''}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
