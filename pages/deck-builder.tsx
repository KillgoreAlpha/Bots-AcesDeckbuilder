import { useState, useEffect, useMemo, useRef } from "react";
import { NextPageWithLayout } from "../interfaces/layout.interface";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { ICardWithType, IAttack, IWeapon, ISubSystem, SupportUnitSlotState, WeaponSystem } from "../interfaces/app.interface";
import { validateDeckClient, DeckCard, getCardBuildPoints, getDeckCardCost } from "../lib/clientDeckValidation";
import { CardType } from "../lib/cardUtils";
import { parseQuery, matchesQuery } from "../lib/cardSearchUtils";
import { CardFilters, DEFAULT_CARD_FILTERS, applyCardFilters } from "../lib/cardFilters";
import { syncSupportUnitSlots } from "../lib/supportUnitConstraints";
import { compoundSubWeaponCost, variableSubWeaponDiscount } from '../lib/weaponSystemBP';
import { PersistentHeader } from '../components/deck-builder/PersistentHeader';
import { TabBar, ActiveTab } from '../components/deck-builder/TabBar';
import { BuildTab } from '../components/deck-builder/BuildTab';
import { TerrainTab } from '../components/deck-builder/TerrainTab';
import { SubunitTab } from '../components/deck-builder/SubunitTab';
import { DeckInfoTab } from '../components/deck-builder/DeckInfoTab';
import { CompoundVariableTab } from '../components/deck-builder/CompoundVariableTab';
import { ExtrasTab } from '../components/deck-builder/ExtrasTab';
import { DeckStatsBar } from '../components/deck-builder/DeckStatsBar';

// Pilot level cost lookup (30 BP per level above 1)
const getPilotLevelCost = (level: number): number => {
  return (level - 1) * 30;
};

function transformDeckCards(
  deckCards: any[],
  onTerrain?: (terrainId: number) => void
): DeckCard[] {
  const transformed: DeckCard[] = [];
  deckCards?.forEach((deckCard: any) => {
    const cardType = deckCard.cardType;
    let card = null;

    if (cardType === 'weapon' && deckCard.weapon) {
      card = deckCard.weapon;
    } else if (cardType === 'attack' && deckCard.attack) {
      card = deckCard.attack;
    } else if (cardType === 'sub_system' && deckCard.subSystem) {
      card = deckCard.subSystem;
    } else if (cardType === 'skill' && deckCard.skill) {
      card = deckCard.skill;
    } else if (cardType === 'terrain' && deckCard.terrain) {
      card = deckCard.terrain;
      onTerrain?.(card.id);
    } else if (cardType === 'extra' && deckCard.extra) {
      card = deckCard.extra;
    }

    if (card && cardType !== 'terrain') {
      transformed.push({
        cardType: cardType as CardType,
        cardId: card.id,
        cardNumber: card.cardNumber,
        quantity: deckCard.quantity || 1,
        card,
      });
    }
  });
  return transformed;
}

const DeckBuilderPage: NextPageWithLayout = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { deckId, cloneFrom } = router.query;

  // Edit mode detection
  const isEditMode = !!deckId;

  // Deck state
  const [deckTitle, setDeckTitle] = useState("My New Deck");
  const [deckDescription, setDeckDescription] = useState("");
  const [pilotRank, setPilotRank] = useState(1);
  const [selectedTerrainId, setSelectedTerrainId] = useState<number | null>(null);
  const [deckCards, setDeckCards] = useState<DeckCard[]>([]);
  const [loadedDeckId, setLoadedDeckId] = useState<string | null>(null);
  const [loadedDeck, setLoadedDeck] = useState<any>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Tab state
  const [activeTab, setActiveTab] = useState<ActiveTab>('build');
  const [weaponSystems, setWeaponSystems] = useState<WeaponSystem[]>([]);

  // Card browsing state
  const [availableCards, setAvailableCards] = useState<ICardWithType[]>([]);
  const [selectedCardType, setSelectedCardType] = useState<CardType | 'all'>('all');
  // All attack cards — loaded once for signature-attack auto-linking
  const [allAttackCards, setAllAttackCards] = useState<IAttack[]>([]);
  const [allWeaponCards, setAllWeaponCards] = useState<IWeapon[]>([]);
  const [allAmmoCards, setAllAmmoCards] = useState<IWeapon[]>([]);
  const [supportUnitSlots, setSupportUnitSlots] = useState<SupportUnitSlotState[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [advancedQuery, setAdvancedQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Advanced filtering state
  const [cardFilters, setCardFiltersState] = useState<CardFilters>(DEFAULT_CARD_FILTERS);
  const setCardFilter = <K extends keyof CardFilters>(key: K, value: CardFilters[K]) => {
    setCardFiltersState((prev) => ({ ...prev, [key]: value }));
  };
  const resetCardFilters = () => setCardFiltersState(DEFAULT_CARD_FILTERS);

  // localStorage draft restore — runs once after router is ready, only in new-deck mode
  const draftRestoredRef = useRef(false);
  // Loading an existing deck batches setDeckTitle/setDeckCards/etc. together with
  // setLoadedDeckId in the same commit, which makes the "mark as unsaved" effect
  // below (keyed on those same fields) fire right after — with loadedDeckId
  // already truthy, so it flags a freshly-loaded, untouched deck as dirty. This
  // ref lets the load effect suppress that one accidental firing.
  const skipDirtyCheckRef = useRef(false);
  useEffect(() => {
    if (!router.isReady || draftRestoredRef.current) return;
    if (deckId || cloneFrom) return;
    draftRestoredRef.current = true;
    try {
      const raw = localStorage.getItem('bna_deck_draft');
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (Array.isArray(draft.deckCards)) setDeckCards(draft.deckCards);
      if (typeof draft.pilotRank === 'number') setPilotRank(draft.pilotRank);
      if (draft.selectedTerrainId !== undefined) setSelectedTerrainId(draft.selectedTerrainId);
      if (typeof draft.deckTitle === 'string') setDeckTitle(draft.deckTitle);
      if (typeof draft.deckDescription === 'string') setDeckDescription(draft.deckDescription);
      if (Array.isArray(draft.weaponSystems)) setWeaponSystems(draft.weaponSystems);
    } catch {
      // Corrupted JSON — ignore
    }
  }, [router.isReady, deckId, cloneFrom]);

  // Cover art state
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
  const [coverImageError, setCoverImageError] = useState<string | null>(null);
  const [isCoverUploading, setIsCoverUploading] = useState(false);

  // Load existing deck if in edit mode
  useEffect(() => {
    if (!deckId || !session) return;

    const loadDeck = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/decks/cards", {
          method: "POST",
          body: JSON.stringify({ id: deckId }),
        });

        if (!response.ok) {
          throw new Error("Failed to load deck");
        }

        const deck = await response.json();
        setLoadedDeck(deck);

        // Populate deck builder state
        setDeckTitle(deck.title || "");
        setDeckDescription(deck.description || "");
        setPilotRank(deck.pilotRank || 1);
        setLoadedDeckId(deck.id);
        setCoverImageUrl(deck.coverImage || null);

        // Populate slots from server before setting deckCards.
        // The slot sync useEffect (keyed on deckCards) will run after setDeckCards;
        // setting slots first means syncSupportUnitSlots finds existing slots and preserves their loadout.
        if (Array.isArray(deck.supportUnitSlots)) {
          const resolvedSlots: SupportUnitSlotState[] = deck.supportUnitSlots.map((slot: any) => ({
            id: slot.id,
            cardNumber: slot.cardNumber,
            slotIndex: slot.slotIndex,
            loadout: (slot.loadout || []).map((lc: any) => {
              const deckCardMatch = deck.deckCards?.find(
                (dc: any) => dc.cardType === lc.cardType && (dc.weapon?.id === lc.cardId || dc.subSystem?.id === lc.cardId)
              );
              const card = deckCardMatch?.weapon || deckCardMatch?.subSystem || null;
              return { id: lc.id, cardType: lc.cardType, cardId: lc.cardId, quantity: lc.quantity, card };
            }).filter((lc: any) => lc.card !== null),
            systemAssignments: Array.isArray(slot.systemAssignments) ? slot.systemAssignments : [],
          }));
          setSupportUnitSlots(resolvedSlots);
        }
        const freshDeckCards = transformDeckCards(deck.deckCards, (terrainId) => setSelectedTerrainId(terrainId));
        setDeckCards(freshDeckCards);

        // Apply bpOverride for weapon systems loaded from API
        const rawSystems = deck.weaponSystems;
        if (rawSystems) {
          const systems: WeaponSystem[] = typeof rawSystems === 'string'
            ? JSON.parse(rawSystems)
            : rawSystems;
          if (Array.isArray(systems) && systems.length > 0) {
            setWeaponSystems(systems);
            setDeckCards(prev => prev.map(dc => {
              if (dc.cardType !== 'weapon') return dc;
              for (const system of systems) {
                const allSystemIds = [system.primaryWeaponId, ...system.subWeaponIds];
                const copyCount = allSystemIds.filter(id => id === dc.cardId).length;
                if (copyCount === 0) continue;
                if (system.type === 'compound') {
                  const isSubWeapon = system.subWeaponIds.includes(dc.cardId);
                  if (isSubWeapon) {
                    return { ...dc, systemId: system.id, bpOverride: compoundSubWeaponCost(getCardBuildPoints(dc)), systemCopyCount: copyCount };
                  }
                  return { ...dc, systemId: system.id, systemCopyCount: copyCount };
                } else {
                  // Variable: index-based discount to handle duplicate weapon IDs correctly
                  const allWeapons = allSystemIds.map((id, idx) => {
                    const found = prev.find(d => d.cardType === 'weapon' && d.cardId === id);
                    return { id, idx, baseCost: found ? getCardBuildPoints(found) : 0 };
                  });
                  // All copies of the same weapon get the same discount (same base cost, same partner structure)
                  const base = getCardBuildPoints(dc);
                  const firstIdx = allWeapons.findIndex(w => w.id === dc.cardId);
                  const otherSlots = allWeapons.filter((_, i) => i !== firstIdx);
                  let discount = 0;
                  if (base >= 40 && otherSlots.some(w => w.baseCost >= 25)) {
                    discount = Math.min(Math.floor(base / 20) * 5, 20);
                  }
                  return { ...dc, systemId: system.id, bpOverride: base - discount, systemCopyCount: copyCount };
                }
              }
              return dc;
            }));
          }
        }

        setHasUnsavedChanges(false);
        draftRestoredRef.current = true;
        // Suppress the "mark as unsaved" effect's next run — it's about to fire
        // for this same batch of state changes and would otherwise immediately
        // re-flag this freshly-loaded, untouched deck as having unsaved changes.
        skipDirtyCheckRef.current = true;

        const editDraftRaw = localStorage.getItem(`bna_deck_draft_${deckId}`);
        if (editDraftRaw) {
          try {
            const draft = JSON.parse(editDraftRaw);
            const age = Date.now() - (draft.savedAt ?? 0);
            if (age < 60 * 60 * 1000) {
              if (typeof draft.pilotRank === 'number') setPilotRank(draft.pilotRank);
              if (draft.selectedTerrainId !== undefined) setSelectedTerrainId(draft.selectedTerrainId);
              if (typeof draft.deckTitle === 'string') setDeckTitle(draft.deckTitle);
              if (typeof draft.deckDescription === 'string') setDeckDescription(draft.deckDescription);
              if (Array.isArray(draft.supportUnitSlots)) setSupportUnitSlots(draft.supportUnitSlots);
              if (Array.isArray(draft.deckCards)) setDeckCards(draft.deckCards);
              if (Array.isArray(draft.weaponSystems)) setWeaponSystems(draft.weaponSystems);
              // Restoring a draft means the builder differs from the saved server
              // deck — unlike a clean load, this genuinely is an unsaved change.
              setHasUnsavedChanges(true);
              window.bus.publish('alert', { type: 'success', message: 'Unsaved changes restored from your previous session' });
              return;
            } else {
              localStorage.removeItem(`bna_deck_draft_${deckId}`);
            }
          } catch {
            localStorage.removeItem(`bna_deck_draft_${deckId}`);
          }
        }

        window.bus.publish("alert", {
          type: "success",
          message: `Loaded deck: ${deck.title}`,
        });
      } catch (error) {
        window.bus.publish("alert", {
          type: "error",
          message: error instanceof Error ? error.message : "Failed to load deck",
        });
        router.push("/deck-builder");
      } finally {
        setIsLoading(false);
      }
    };

    loadDeck();
  }, [deckId, session, router]);

  // Clone mode: load source deck cards into a new unsaved deck
  useEffect(() => {
    if (!cloneFrom || typeof cloneFrom !== 'string' || !session) return;

    const cloneDeck = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/decks/cards", {
          method: "POST",
          body: JSON.stringify({ id: cloneFrom }),
        });

        if (!response.ok) {
          throw new Error("Failed to load source deck");
        }

        const deck = await response.json();

        setDeckTitle(`Copy of ${deck.title || ""}`);
        setDeckDescription(deck.description || "");
        setPilotRank(deck.pilotRank || 1);
        // loadedDeckId intentionally not set — keeps builder in new-deck mode

        setDeckCards(transformDeckCards(deck.deckCards, (terrainId) => setSelectedTerrainId(terrainId)));
        setHasUnsavedChanges(false);
        window.bus.publish("alert", {
          type: "success",
          message: `Cloned deck: ${deck.title}`,
        });
      } catch (error) {
        window.bus.publish("alert", {
          type: "error",
          message: error instanceof Error ? error.message : "Failed to clone deck",
        });
      } finally {
        setIsLoading(false);
      }
    };

    cloneDeck();
  }, [cloneFrom, session]);

  // Mark as having unsaved changes when deck is modified
  useEffect(() => {
    if (skipDirtyCheckRef.current) {
      skipDirtyCheckRef.current = false;
      return;
    }
    if (loadedDeckId) {
      setHasUnsavedChanges(true);
    }
  }, [deckCards, pilotRank, selectedTerrainId, deckTitle, deckDescription]);

  // Write draft to localStorage on state change, debounced so rapid typing in
  // title/description doesn't serialize the whole deck on every keystroke.
  useEffect(() => {
    if (!router.isReady || !draftRestoredRef.current) return;
    if (cloneFrom) return;
    const draftKey = loadedDeckId ? `bna_deck_draft_${loadedDeckId}` : 'bna_deck_draft';
    const timeoutId = setTimeout(() => {
      localStorage.setItem(draftKey, JSON.stringify({
        deckCards,
        pilotRank,
        selectedTerrainId,
        deckTitle,
        deckDescription,
        supportUnitSlots,
        weaponSystems,
        savedAt: Date.now(),
      }));
    }, 400);
    return () => clearTimeout(timeoutId);
  }, [router.isReady, cloneFrom, loadedDeckId, deckCards, pilotRank, selectedTerrainId, deckTitle, deckDescription, supportUnitSlots, weaponSystems]);

  // Load all attack cards once for signature-attack linking
  useEffect(() => {
    fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardType: 'attack' }),
    })
      .then(r => r.json())
      .then(data => {
        const attacks = ((data.cards || []) as any[]).map(item => item.card || item) as IAttack[];
        setAllAttackCards(attacks);
      })
      .catch(() => {});
  }, []);

  // Load all ammo cards once for ammo auto-add
  useEffect(() => {
    fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardType: 'weapon' }),
    })
      .then(r => r.json())
      .then(data => {
        const weapons = ((data.cards || []) as any[]).map(item => item.card || item) as IWeapon[];
        setAllWeaponCards(weapons);
        setAllAmmoCards(weapons.filter(w => w.additionalType === 'Ammo'));
      })
      .catch(() => {});
  }, []);

  // Keep support unit slots in sync with deck card quantities
  useEffect(() => {
    setSupportUnitSlots(prev => syncSupportUnitSlots(deckCards, prev));
  }, [deckCards]);

  // Load available cards
  useEffect(() => {
    const fetchCards = async () => {
      setIsLoading(true);
      try {
        const params: any = {};
        if (selectedCardType !== 'all') {
          params.cardType = selectedCardType;
        }

        const response = await fetch("/api/cards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch cards");
        }

        const data = await response.json();
        // Search API returns flat objects; wrap into { cardType, card } for ICardWithType
        setAvailableCards(
          ((data.cards || []) as any[]).map(item =>
            item.card ? item : { cardType: item.cardType, card: item }
          ) as ICardWithType[]
        );
      } catch (error) {
        window.bus.publish("alert", {
          type: "error",
          message: error instanceof Error ? error.message : "Failed to load cards",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchCards();
  }, [selectedCardType]);

  // Calculate deck statistics
  const deckStats = useMemo(() => {
    let totalBuildPoints = 0;
    let pilotDeckCount = 0;
    let weaponsDeckCount = 0;
    let subSystemsDeckCount = 0;
    let supportUnitCount = 0;

    const pilotLevelCost = getPilotLevelCost(pilotRank);
    totalBuildPoints += pilotLevelCost;

    deckCards.forEach((deckCard) => {
      const { cardType, quantity, card } = deckCard;

      if (cardType === 'weapon') {
        const grantedQty = deckCard.grantedQty ?? 0;
        if (grantedQty > 0) {
          // Ammo card: free copies (up to grantedQty) cost 0; extra copies cost the real buildPoint
          const paidQty = Math.max(0, quantity - grantedQty);
          totalBuildPoints += getCardBuildPoints(deckCard) * paidQty;
        } else if (deckCard.bpOverride !== undefined && deckCard.systemCopyCount !== undefined && deckCard.systemCopyCount < quantity) {
          const baseBP = getCardBuildPoints(deckCard);
          totalBuildPoints += deckCard.bpOverride * deckCard.systemCopyCount + baseBP * (quantity - deckCard.systemCopyCount);
        } else {
          totalBuildPoints += getDeckCardCost(deckCard) * quantity;
        }
        weaponsDeckCount += quantity;
      } else if (cardType === 'sub_system') {
        totalBuildPoints += getDeckCardCost(deckCard) * quantity;
        subSystemsDeckCount += quantity;
        if (((card as ISubSystem).type || '').toLowerCase().includes('support unit')) {
          supportUnitCount += quantity;
        }
      } else if (cardType === 'attack') {
        totalBuildPoints += getCardBuildPoints(deckCard) * quantity;
        pilotDeckCount += quantity;
      } else if (cardType === 'skill') {
        totalBuildPoints += getCardBuildPoints(deckCard) * quantity;
        pilotDeckCount += quantity;
      }
    });

    // Add loadout card costs (weapons use buildPoint, sub-systems use cost)
    const loadoutCost = supportUnitSlots.reduce((total, slot) =>
      total + slot.loadout.reduce((s, lc) => {
        return s + getCardBuildPoints(lc) * lc.quantity;
      }, 0), 0
    );
    totalBuildPoints += loadoutCost;

    return {
      totalBuildPoints,
      pilotDeckCount,
      weaponsDeckCount,
      subSystemsDeckCount,
      totalCards: pilotDeckCount + weaponsDeckCount + subSystemsDeckCount,
      pilotLevelCost,
      supportUnitCount,
    };
  }, [deckCards, pilotRank, supportUnitSlots]);

  // Validate deck using comprehensive validation
  const validation = useMemo(() => {
    // Use the comprehensive client-side validation
    return validateDeckClient(deckCards, pilotRank, selectedTerrainId, 750);
  }, [deckCards, pilotRank, selectedTerrainId]);

  // Add card to deck
  const handleAddCard = (cardWithType: ICardWithType) => {
    const { cardType, card } = cardWithType;

    // Enforce Special Attack copy cap (weapon-granted attacks only)
    if (cardType === 'attack') {
      const attack = card as IAttack;
      if (attack.baseWeapon) {
        const weaponCount = deckCards
          .filter(dc => dc.cardType === 'weapon' && (dc.card as IWeapon).cardName === attack.baseWeapon)
          .reduce((sum, dc) => sum + dc.quantity, 0);
        const currentEntry = deckCards.find(dc => dc.cardType === 'attack' && dc.cardId === attack.id);
        const currentCount = currentEntry?.quantity ?? 0;

        if (currentCount >= weaponCount) {
          window.bus.publish("alert", {
            type: "error",
            message: weaponCount === 0
              ? `Add ${attack.baseWeapon} to your Weapons Deck first to unlock this Special Attack`
              : `Cannot add more ${attack.cardName}: limited to ${weaponCount} (one per ${attack.baseWeapon} in deck)`,
          });
          return;
        }
      }
    }

    setDeckCards(prev => {
      const existingIndex = prev.findIndex(dc => dc.cardType === cardType && dc.cardId === card.id);
      let updated: DeckCard[] = existingIndex >= 0
        ? prev.map((dc, i) => i === existingIndex ? { ...dc, quantity: dc.quantity + 1 } : dc)
        : [...prev, { cardType, cardId: card.id, cardNumber: card.cardNumber, quantity: 1, card }];

      // Auto-add signature Special Attack and ammo cards when adding a weapon
      if (cardType === 'weapon') {
        const weaponName = (card as IWeapon).cardName;

        // Signature Special Attack (existing logic, unchanged)
        const signatureAttack = allAttackCards.find(a => a.baseWeapon === weaponName);
        if (signatureAttack) {
          const attackIndex = updated.findIndex(dc => dc.cardType === 'attack' && dc.cardId === signatureAttack.id);
          updated = attackIndex >= 0
            ? updated.map((dc, i) => i === attackIndex ? { ...dc, quantity: dc.quantity + 1 } : dc)
            : [...updated, { cardType: 'attack', cardId: signatureAttack.id, cardNumber: signatureAttack.cardNumber, quantity: 1, card: signatureAttack }];
        }

        // Ammo card for this weapon — derive qty and ammo name from the effectKeyword
        // Pattern: "Add N [AmmoName]s to your Weapons Deck" (effectKeyword uses plural form)
        const effectKeyword = (card as IWeapon).effectKeyword ?? '';
        const ammoMatch = effectKeyword.match(/Add (\d+) (.+?) to your/);
        if (ammoMatch) {
          const qty = parseInt(ammoMatch[1]);
          // Ammo card names are singular; strip trailing 's' to match
          const ammoNameSingular = ammoMatch[2].replace(/s$/, '');
          const ammoCard = allAmmoCards.find(
            a => a.cardName === ammoNameSingular && a.baseWeapon === weaponName
          );
          if (ammoCard) {
            const ammoEntry = updated.find(dc => dc.cardType === 'weapon' && dc.cardId === ammoCard.id);
            updated = ammoEntry
              ? updated.map(dc =>
                  dc.cardType === 'weapon' && dc.cardId === ammoCard.id
                    ? { ...dc, quantity: dc.quantity + qty, grantedQty: (dc.grantedQty ?? 0) + qty }
                    : dc
                )
              : [...updated, {
                  cardType: 'weapon' as const,
                  cardId: ammoCard.id,
                  cardNumber: ammoCard.cardNumber,
                  quantity: qty,
                  card: ammoCard,
                  bpOverride: 0,
                  grantedQty: qty,
                }];
          }
        }
      }

      // Auto-add ammo granted by a sub-system
      if (cardType === 'sub_system') {
        const grantAmmo = (card as ISubSystem).grantAmmo;
        const grantAmmoQty = (card as ISubSystem).grantAmmoQty ?? 1;
        if (grantAmmo) {
          const ammoCard = allAmmoCards.find(a => a.cardName === grantAmmo);
          if (ammoCard) {
            const ammoEntry = updated.find(dc => dc.cardType === 'weapon' && dc.cardId === ammoCard.id);
            updated = ammoEntry
              ? updated.map(dc =>
                  dc.cardType === 'weapon' && dc.cardId === ammoCard.id
                    ? { ...dc, quantity: dc.quantity + grantAmmoQty, grantedQty: (dc.grantedQty ?? 0) + grantAmmoQty }
                    : dc
                )
              : [...updated, {
                  cardType: 'weapon' as const,
                  cardId: ammoCard.id,
                  cardNumber: ammoCard.cardNumber,
                  quantity: grantAmmoQty,
                  card: ammoCard,
                  bpOverride: 0,
                  grantedQty: grantAmmoQty,
                }];
          }
        }
      }

      return updated;
    });

    setHasUnsavedChanges(true);
    window.bus.publish("alert", {
      type: "success",
      message: `Added ${card.cardName} to deck`,
    });
  };

  // Remove card from deck
  const handleRemoveCard = (cardType: CardType, cardId: number) => {
    setDeckCards(prev => {
      const existingIndex = prev.findIndex(dc => dc.cardType === cardType && dc.cardId === cardId);
      if (existingIndex < 0) return prev;

      const removedCard = prev[existingIndex];

      let updated = prev
        .map((dc, i) => i === existingIndex ? { ...dc, quantity: dc.quantity - 1 } : dc)
        .filter(dc => dc.quantity > 0);

      // Auto-remove one copy of the signature Special Attack when removing a weapon
      if (cardType === 'weapon') {
        const weaponName = (removedCard.card as IWeapon).cardName;
        const newWeaponCount = removedCard.quantity - 1;
        const attackEntry = updated.find(
          dc => dc.cardType === 'attack' && (dc.card as IAttack).baseWeapon === weaponName
        );
        if (attackEntry && attackEntry.quantity > newWeaponCount) {
          updated = updated
            .map(dc => dc === attackEntry ? { ...dc, quantity: newWeaponCount } : dc)
            .filter(dc => dc.quantity > 0);
        }

        // Auto-remove ammo granted by this weapon
        const effectKeyword = (removedCard.card as IWeapon).effectKeyword ?? '';
        const ammoMatch = effectKeyword.match(/Add (\d+) (.+?) to your/);
        if (ammoMatch) {
          const ammoQtyPerWeapon = parseInt(ammoMatch[1]);
          const ammoNameSingular = ammoMatch[2].replace(/s$/, '');
          const ammoCard = allAmmoCards.find(
            a => a.cardName === ammoNameSingular && a.baseWeapon === weaponName
          );
          if (ammoCard) {
            const ammoEntry = updated.find(dc => dc.cardType === 'weapon' && dc.cardId === ammoCard.id);
            if (ammoEntry) {
              const maxAmmo = newWeaponCount * ammoQtyPerWeapon;
              if (ammoEntry.quantity > maxAmmo) {
                updated = updated
                  .map(dc => dc === ammoEntry ? { ...dc, quantity: maxAmmo, grantedQty: Math.min(dc.grantedQty ?? 0, maxAmmo) } : dc)
                  .filter(dc => dc.quantity > 0);
              }
            }
          }
        }
      }

      // Auto-remove ammo granted by a sub-system
      if (cardType === 'sub_system') {
        const grantAmmo = (removedCard.card as ISubSystem).grantAmmo;
        const grantAmmoQty = (removedCard.card as ISubSystem).grantAmmoQty ?? 1;
        if (grantAmmo) {
          const ammoCard = allAmmoCards.find(a => a.cardName === grantAmmo);
          if (ammoCard) {
            const ammoEntry = updated.find(dc => dc.cardType === 'weapon' && dc.cardId === ammoCard.id);
            if (ammoEntry) {
              const maxAmmo = (removedCard.quantity - 1) * grantAmmoQty;
              if (ammoEntry.quantity > maxAmmo) {
                updated = updated
                  .map(dc => dc === ammoEntry ? { ...dc, quantity: maxAmmo, grantedQty: Math.min(dc.grantedQty ?? 0, maxAmmo) } : dc)
                  .filter(dc => dc.quantity > 0);
              }
            }
          }
        }
      }

      return updated;
    });

    setHasUnsavedChanges(true);
  };

  const handleAddLoadoutCard = (
    slotCardNumber: string,
    slotIndex: number,
    cardType: 'weapon' | 'sub_system',
    cardId: number,
    card: IWeapon | ISubSystem
  ) => {
    setSupportUnitSlots(prev =>
      prev.map(slot => {
        if (slot.cardNumber !== slotCardNumber || slot.slotIndex !== slotIndex) return slot;
        const alreadyAssigned = slot.loadout.some(
          lc => lc.cardType === cardType && lc.cardId === cardId
        );
        if (alreadyAssigned) return slot;
        return {
          ...slot,
          loadout: [...slot.loadout, { cardType, cardId, quantity: 1, card }],
        };
      })
    );
    setHasUnsavedChanges(true);
  };

  const handleRemoveLoadoutCard = (
    slotCardNumber: string,
    slotIndex: number,
    cardType: 'weapon' | 'sub_system',
    cardId: number
  ) => {
    setSupportUnitSlots(prev =>
      prev.map(slot => {
        if (slot.cardNumber !== slotCardNumber || slot.slotIndex !== slotIndex) return slot;
        return {
          ...slot,
          loadout: slot.loadout.filter(
            lc => !(lc.cardType === cardType && lc.cardId === cardId)
          ),
        };
      })
    );
    setHasUnsavedChanges(true);
  };

  const handleSystemConfirm = ({ system, bpOverrides }: { system: WeaponSystem; bpOverrides: Record<number, number> }) => {
    setWeaponSystems(prev => {
      const existing = prev.findIndex(s => s.id === system.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = system;
        return updated;
      }
      return [...prev, system];
    });
    setDeckCards(prev => {
      // Weapon IDs belonging to compound systems nested inside this variable system
      // — keep their compound systemId, only update bpOverride
      const nestedCompoundWeaponIds = new Set<number>(
        (system.nestedCompoundIds ?? []).flatMap(cid => {
          const cs = weaponSystems.find(s => s.id === cid);
          return cs ? [cs.primaryWeaponId, ...cs.subWeaponIds] : [];
        })
      );
      // Count how many times each cardId appears directly in this system
      const directIds = [system.primaryWeaponId, ...system.subWeaponIds];
      const systemCopyCount = (cardId: number) => directIds.filter(id => id === cardId).length;
      const withSystemIds = prev.map(dc => {
        if (dc.cardType !== 'weapon') return dc;
        const discounted = bpOverrides[dc.cardId];
        if (discounted !== undefined) {
          if (nestedCompoundWeaponIds.has(dc.cardId)) {
            return { ...dc, bpOverride: discounted };
          }
          return { ...dc, systemId: system.id, bpOverride: discounted, systemCopyCount: systemCopyCount(dc.cardId) };
        }
        if (dc.systemId === system.id) {
          const { systemId: _sid, bpOverride: _bp, systemCopyCount: _sc, ...rest } = dc;
          return rest;
        }
        return dc;
      });
      if (system.type !== 'compound') return withSystemIds;
      // Compute total sub-weapon copies per weapon name across all compound systems
      // (previous systems excluding this one, plus this system's new sub list)
      const subCopiesByName = new Map<string, number>();
      const prevCompound = weaponSystems.filter(s => s.type === 'compound' && s.id !== system.id);
      for (const cs of [...prevCompound, system]) {
        for (const id of cs.subWeaponIds) {
          const wc = withSystemIds.find(dc => dc.cardType === 'weapon' && dc.cardId === id);
          if (wc) {
            const n = wc.card.cardName;
            subCopiesByName.set(n, (subCopiesByName.get(n) ?? 0) + 1);
          }
        }
      }
      // Reduce attack quantity by sub-weapon copies; each non-sub copy still grants 1 attack slot
      const reduced = withSystemIds.map(dc => {
        if (dc.cardType !== 'attack') return dc;
        const baseWeapon = (dc.card as IAttack).baseWeapon;
        if (!baseWeapon) return dc;
        const weaponDc = withSystemIds.find(w => w.cardType === 'weapon' && w.card.cardName === baseWeapon);
        const weaponQty = weaponDc?.quantity ?? 0;
        const totalSubCopies = subCopiesByName.get(baseWeapon) ?? 0;
        const maxAllowed = Math.max(0, weaponQty - totalSubCopies);
        if (dc.quantity <= maxAllowed) return dc;
        return maxAllowed > 0 ? { ...dc, quantity: maxAllowed } : null;
      }).filter((dc): dc is DeckCard => dc !== null);
      // Restore attacks that were previously removed but now have slots (e.g. weapon removed from sub list)
      const attacksToRestore: DeckCard[] = [];
      for (const wdc of reduced.filter(dc => dc.cardType === 'weapon')) {
        const weaponName = wdc.card.cardName;
        const totalSubCopies = subCopiesByName.get(weaponName) ?? 0;
        const maxAllowed = Math.max(0, wdc.quantity - totalSubCopies);
        if (maxAllowed > 0 && !reduced.some(dc => dc.cardType === 'attack' && (dc.card as IAttack).baseWeapon === weaponName)) {
          const attackCard = allAttackCards.find(a => a.baseWeapon === weaponName);
          if (attackCard && !attacksToRestore.some(a => a.cardId === attackCard.id)) {
            attacksToRestore.push({ cardType: 'attack', cardId: attackCard.id, cardNumber: attackCard.cardNumber, quantity: maxAllowed, card: attackCard });
          }
        }
      }
      return attacksToRestore.length > 0 ? [...reduced, ...attacksToRestore] : reduced;
    });
    setHasUnsavedChanges(true);
  };

  const handleSystemDisband = (systemId: string) => {
    const disbanding = weaponSystems.find(s => s.id === systemId);
    setWeaponSystems(prev => prev.filter(s => s.id !== systemId));
    setDeckCards(prev => {
      // Weapon IDs of compound systems nested in the disbanded variable system
      // — restore their bpOverride to compound-only discount
      const nestedCompoundWeaponIds = new Set<number>(
        (disbanding?.nestedCompoundIds ?? []).flatMap(cid => {
          const cs = weaponSystems.find(s => s.id === cid);
          return cs ? [cs.primaryWeaponId, ...cs.subWeaponIds] : [];
        })
      );
      const withUpdatedWeapons = prev.map(dc => {
        if (dc.cardType !== 'weapon') return dc;
        if (dc.systemId !== systemId) {
          // For nested compound system weapons: restore compound-only override
          if (nestedCompoundWeaponIds.has(dc.cardId)) {
            const cs = weaponSystems.find(s =>
              s.type === 'compound' && [s.primaryWeaponId, ...s.subWeaponIds].includes(dc.cardId)
            );
            if (cs) {
              const base = getCardBuildPoints(dc);
              const isSubWeapon = cs.subWeaponIds.includes(dc.cardId);
              return { ...dc, bpOverride: isSubWeapon ? compoundSubWeaponCost(base) : base };
            }
          }
          return dc;
        }
        const { systemId: _sid, bpOverride: _bp, systemCopyCount: _sc, ...rest } = dc;
        return rest;
      });

      if (disbanding?.type !== 'compound') return withUpdatedWeapons;

      // Restore attacks for sub-weapons freed by this disband
      const remainingCompounds = weaponSystems.filter(s => s.type === 'compound' && s.id !== systemId);
      const remainingSubsByName = new Map<string, number>();
      for (const cs of remainingCompounds) {
        for (const id of cs.subWeaponIds) {
          const wdc = withUpdatedWeapons.find(dc => dc.cardType === 'weapon' && dc.cardId === id);
          if (wdc) remainingSubsByName.set(wdc.card.cardName, (remainingSubsByName.get(wdc.card.cardName) ?? 0) + 1);
        }
      }
      let result: typeof withUpdatedWeapons = withUpdatedWeapons;
      const attacksToRestore: DeckCard[] = [];
      for (const subId of disbanding.subWeaponIds) {
        const wdc = withUpdatedWeapons.find(dc => dc.cardType === 'weapon' && dc.cardId === subId);
        if (!wdc) continue;
        const weaponName = wdc.card.cardName;
        const maxAllowed = Math.max(0, wdc.quantity - (remainingSubsByName.get(weaponName) ?? 0));
        if (maxAllowed <= 0) continue;
        const existing = result.find(dc => dc.cardType === 'attack' && (dc.card as IAttack).baseWeapon === weaponName);
        if (existing) {
          if (existing.quantity < maxAllowed) result = result.map(dc => dc === existing ? { ...dc, quantity: maxAllowed } : dc);
        } else if (!attacksToRestore.some(a => (a.card as IAttack).baseWeapon === weaponName)) {
          const attackCard = allAttackCards.find(a => a.baseWeapon === weaponName);
          if (attackCard) attacksToRestore.push({ cardType: 'attack', cardId: attackCard.id, cardNumber: attackCard.cardNumber, quantity: maxAllowed, card: attackCard });
        }
      }
      return attacksToRestore.length > 0 ? [...result, ...attacksToRestore] : result;
    });
    // Also remove this system from any support unit loadout assignments
    setSupportUnitSlots(prev => prev.map(slot => ({
      ...slot,
      systemAssignments: (slot.systemAssignments ?? []).filter(id => id !== systemId),
    })));
    setHasUnsavedChanges(true);
  };

  const handleAddSystemToLoadout = (cardNumber: string, slotIndex: number, systemId: string) => {
    setSupportUnitSlots(prev => prev.map(slot => {
      if (slot.cardNumber !== cardNumber || slot.slotIndex !== slotIndex) return slot;
      return { ...slot, systemAssignments: [...(slot.systemAssignments ?? []), systemId] };
    }));
    setHasUnsavedChanges(true);
  };

  const handleRemoveSystemFromLoadout = (cardNumber: string, slotIndex: number, systemId: string) => {
    setSupportUnitSlots(prev => prev.map(slot => {
      if (slot.cardNumber !== cardNumber || slot.slotIndex !== slotIndex) return slot;
      return { ...slot, systemAssignments: (slot.systemAssignments ?? []).filter(id => id !== systemId) };
    }));
    setHasUnsavedChanges(true);
  };

  // Save deck (create or update)
  const handleSaveDeck = async () => {
    if (!session) {
      window.bus.publish("alert", {
        type: "error",
        message: "You must be logged in to save a deck",
      });
      return;
    }

    setIsSaving(true);
    try {
      const deckData = {
        title: deckTitle,
        description: deckDescription,
        pilotRank,
        buildPoints: deckStats.totalBuildPoints,
        totalBuildPoints: deckStats.totalBuildPoints,
        totalCards: deckStats.totalCards,
        isLegal: validation.isValid,
        isPublic: true,
        cards: deckCards.map((dc) => ({
          cardType: dc.cardType,
          cardId: dc.cardId,
          cardNumber: dc.cardNumber,
          quantity: dc.quantity,
        })),
        terrainCardId: selectedTerrainId,
        supportUnitSlots: supportUnitSlots.map(slot => ({
          cardNumber: slot.cardNumber,
          slotIndex: slot.slotIndex,
          loadout: slot.loadout.map(lc => ({
            cardType: lc.cardType,
            cardId: lc.cardId,
            quantity: lc.quantity,
          })),
          systemAssignments: slot.systemAssignments ?? [],
        })),
        weaponSystems: weaponSystems,
      };

      let response;
      let resultDeckId;

      if (isEditMode && loadedDeckId) {
        // Update existing deck
        response = await fetch(`/api/decks/${loadedDeckId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(deckData),
        });

        if (!response.ok) {
          throw new Error("Failed to update deck");
        }

        await response.json();
        resultDeckId = loadedDeckId;

        window.bus.publish("alert", {
          type: "success",
          message: "Deck updated successfully!",
        });
      } else {
        // Create new deck
        response = await fetch("/api/decks/new", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(deckData),
        });

        if (!response.ok) {
          throw new Error("Failed to create deck");
        }

        const result = await response.json();
        resultDeckId = result.id;

        window.bus.publish("alert", {
          type: "success",
          message: "Deck created successfully!",
        });
      }

      localStorage.removeItem('bna_deck_draft');
      if (loadedDeckId) localStorage.removeItem(`bna_deck_draft_${loadedDeckId}`);
      setHasUnsavedChanges(false);

      // Redirect to deck view
      router.push(`/decks/${resultDeckId}`);
    } catch (error) {
      window.bus.publish("alert", {
        type: "error",
        message: error instanceof Error ? error.message : "Failed to save deck",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel and return to previous page
  const handleCancel = () => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm(
        "You have unsaved changes. Are you sure you want to leave?"
      );
      if (!confirmed) return;
    }

    if (isEditMode && loadedDeckId) {
      router.push(`/decks/${loadedDeckId}`);
    } else {
      router.push("/decks");
    }
  };

  const handleCoverArtRemove = async () => {
    if (!loadedDeckId) return;
    setCoverImageError(null);
    try {
      const res = await fetch('/api/decks/remove-cover', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deckId: loadedDeckId }),
      });
      if (!res.ok) {
        const data = await res.json();
        setCoverImageError(data.message || 'Failed to remove cover art.');
        return;
      }
      setCoverImageUrl(null);
    } catch {
      setCoverImageError('Failed to remove cover art. Please try again.');
    }
  };

  const handleCoverArtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCoverImageError(null);

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setCoverImageError('Only JPG and PNG files are accepted.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setCoverImageError('File must be 2 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      setIsCoverUploading(true);
      try {
        const res = await fetch('/api/decks/upload-cover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deckId: loadedDeckId, image: dataUrl, mimeType: file.type }),
        });
        const data = await res.json();
        if (!res.ok) {
          setCoverImageError(data.message || 'Upload failed.');
          return;
        }
        setCoverImageUrl(data.coverImage);
      } catch {
        setCoverImageError('Upload failed. Please try again.');
      } finally {
        setIsCoverUploading(false);
      }
    };
    reader.readAsDataURL(file);

    e.target.value = '';
  };

  // Filter cards for display with advanced criteria
  const filteredCards = useMemo(() => {
    let results = availableCards.filter((cw) => {
      if (!cw?.card) return false;
      if (cw.cardType === 'terrain') return false;
      if (selectedCardType !== 'all' && cw.cardType !== selectedCardType) return false;
      const name = cw.card.cardName?.toLowerCase() ?? '';
      const num = cw.card.cardNumber?.toLowerCase() ?? '';
      if (searchQuery && !name.includes(searchQuery.toLowerCase()) && !num.includes(searchQuery.toLowerCase())) return false;
      return true;
    });
    results = applyCardFilters(results, selectedCardType, cardFilters);
    return results;
  }, [availableCards, searchQuery, selectedCardType, cardFilters]);

  const parsedAdvanced = useMemo(() => parseQuery(advancedQuery), [advancedQuery]);
  const filteredCardsAdvanced = useMemo(() => {
    if (!advancedQuery.trim()) return filteredCards;
    return filteredCards.filter((c) => matchesQuery(c, parsedAdvanced));
  }, [filteredCards, advancedQuery, parsedAdvanced]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Login Required</h2>
          <p className="mb-4">You must be logged in to use the deck builder.</p>
          <button
            onClick={() => router.push("/auth/signin")}
            className="bg-primary text-white px-6 py-2 rounded hover:opacity-80"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-4 pb-28">
      <PersistentHeader
        deckTitle={deckTitle}
        setDeckTitle={setDeckTitle}
        hasUnsavedChanges={hasUnsavedChanges}
        isSaving={isSaving}
        isEditMode={isEditMode}
        loadedDeck={loadedDeck}
        loadedDeckId={loadedDeckId}
        onSave={handleSaveDeck}
        onCancel={handleCancel}
      />
      <TabBar activeTab={activeTab} setActiveTab={setActiveTab} supportUnitCount={deckStats.supportUnitCount} />

      {activeTab === 'deck-info' && (
        <DeckInfoTab
          deckTitle={deckTitle}
          setDeckTitle={setDeckTitle}
          deckDescription={deckDescription}
          setDeckDescription={setDeckDescription}
          coverImageUrl={coverImageUrl}
          isCoverUploading={isCoverUploading}
          coverImageError={coverImageError}
          loadedDeckId={loadedDeckId}
          onCoverArtUpload={handleCoverArtUpload}
          onCoverArtRemove={handleCoverArtRemove}
          deckCards={deckCards}
          weaponSystems={weaponSystems}
          supportUnitSlots={supportUnitSlots}
        />
      )}
      {activeTab === 'build' && (
        <BuildTab
          pilotRank={pilotRank}
          setPilotRank={setPilotRank}
          validation={validation}
          deckStats={deckStats}
          availableCards={availableCards}
          isLoading={isLoading}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          advancedQuery={advancedQuery}
          setAdvancedQuery={setAdvancedQuery}
          selectedCardType={selectedCardType}
          setSelectedCardType={setSelectedCardType}
          cardFilters={cardFilters}
          setCardFilter={setCardFilter}
          resetCardFilters={resetCardFilters}
          filteredCards={filteredCardsAdvanced}
          allAttackCards={allAttackCards}
          allWeaponCards={allWeaponCards}
          deckCards={deckCards}
          weaponSystems={weaponSystems}
          onAddCard={handleAddCard}
          onRemoveCard={handleRemoveCard}
          onAddCardFromDeck={handleAddCard}

        />
      )}
      {activeTab === 'terrain' && (
        <TerrainTab selectedTerrainId={selectedTerrainId} setSelectedTerrainId={setSelectedTerrainId} />
      )}
      {activeTab === 'subunit' && deckStats.supportUnitCount > 0 && (
        <SubunitTab
          supportUnitSlots={supportUnitSlots}
          deckCards={deckCards}
          weaponSystems={weaponSystems}
          onAddLoadoutCard={handleAddLoadoutCard}
          onRemoveLoadoutCard={handleRemoveLoadoutCard}
          onAddSystemToLoadout={handleAddSystemToLoadout}
          onRemoveSystemFromLoadout={handleRemoveSystemFromLoadout}
        />
      )}
      {activeTab === 'compound-variable' && (
        <CompoundVariableTab
          deckCards={deckCards}
          weaponSystems={weaponSystems}
          supportUnitSlots={supportUnitSlots}
          onSystemConfirm={handleSystemConfirm}
          onSystemDisband={handleSystemDisband}
        />
      )}
      {activeTab === 'extras' && (
        <ExtrasTab
          deckCards={deckCards}
          pilotRank={pilotRank}
          onAddCard={handleAddCard}
          onRemoveCard={handleRemoveCard}
        />
      )}

      {/* Fixed bottom stats banner */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-cs-border bg-cs-surface shadow-lg px-4 py-2">
        <DeckStatsBar deckCards={deckCards} deckStats={deckStats} maxBP={validation.effectiveMaxBP} isValid={validation.isValid} skillRanks={validation.skillRanks} />
      </div>
    </div>
  );
};

DeckBuilderPage.layoutWidth = 'full';

export default DeckBuilderPage;
