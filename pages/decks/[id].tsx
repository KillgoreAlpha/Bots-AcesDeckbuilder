import type { NextPage } from "next";
import { useSession } from "next-auth/react";
import { getToken } from "next-auth/jwt";
import { useRouter } from "next/router";
import prisma, { DECK_CARD_RELATIONS } from "../../lib/prisma";
import { useEffect, useState } from "react";
import { BotsAndAcesCard } from "../../components/ui/BotsAndAcesCard";
import CardImage from "../../components/ui/CardImage";
import { IDeck } from "../../interfaces/app.interface";
import { IDeckListingPageProps } from "../../interfaces/page.interface";
import { ICardWithType } from "../../interfaces/app.interface";
import { ExportMenu } from "../../components/export/ExportMenu";
import type { DeckWithCards } from "../../lib/exportUtils";
import LikeButton from "../../components/social/LikeButton";
import { getSystemCardNumber } from "../../lib/weaponSystemBP";
import DeckStats from "../../components/DeckStats";

interface WeaponSystemCardProps {
  system: any;
  deckCards: any[];
  cardNumber: string;
  allSystems: any[];
}

function WeaponSystemCard({ system, deckCards, cardNumber, allSystems }: WeaponSystemCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const findWeapon = (id: number) =>
    deckCards.find((d: any) => d.cardType === 'weapon' && d.weapon?.id === id);

  const nestedCompoundIds = new Set<string>(system.nestedCompoundIds ?? []);
  const nestedCompounds = allSystems.filter((s: any) => nestedCompoundIds.has(s.id));
  const nestedWeaponIds = new Set(
    nestedCompounds.flatMap((c: any) => [c.primaryWeaponId, ...(c.subWeaponIds ?? [])])
  );
  const standaloneIds: number[] = [system.primaryWeaponId, ...(system.subWeaponIds ?? [])]
    .filter((id: number) => !nestedWeaponIds.has(id));

  const typeLabel = system.type === 'compound' ? 'Compound System' : 'Variable System';
  const typeColor = system.type === 'compound' ? 'bg-cs-blue' : 'bg-purple-600';

  return (
    <article className="max-w-[324px] my-4 mx-auto">
      <div className="bg-cs-surface p-3 rounded-xl shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0">
            <span className={`${typeColor} text-white text-xs font-bold py-1 px-2 rounded`}>
              {typeLabel}
            </span>
            <h3 className="text-white font-bold text-lg mt-1">{system.name}</h3>
          </div>
        </div>

        {/* Card Image */}
        <div
          role="button"
          tabIndex={0}
          aria-label="View card image"
          className="mb-3 relative cursor-pointer"
          onClick={() => setIsModalOpen(true)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsModalOpen(true); }}
        >
          <CardImage cardNumber={cardNumber} cardType="extra" cardName={system.name} size="card" className="w-full" />
        </div>

        {/* Weapon composition */}
        <div className="bg-cs-surface p-3 rounded text-sm space-y-1">
          {standaloneIds.map((id: number, idx: number) => {
            const dc = findWeapon(id);
            const name = dc?.weapon?.cardName ?? `Weapon ${id}`;
            const bp = dc?.weapon?.buildPoint ?? 0;
            const isPrimary = system.type === 'compound' && idx === 0;
            return (
              <div key={id} className="flex items-center justify-between gap-2">
                <span className="truncate min-w-0">
                  {isPrimary ? '★ ' : '↳ '}{name}
                </span>
                <span className="text-cs-dim shrink-0 text-xs">{bp} BP</span>
              </div>
            );
          })}
          {nestedCompounds.map((compound: any) => {
            const cIds: number[] = [compound.primaryWeaponId, ...(compound.subWeaponIds ?? [])];
            return (
              <div key={compound.id} className="mt-1 border border-cs-border rounded bg-cs-panel p-1.5">
                <div className="text-xs font-semibold text-cs-blue-bright mb-1">{compound.name}</div>
                {cIds.map((id: number, idx: number) => {
                  const dc = findWeapon(id);
                  const name = dc?.weapon?.cardName ?? `Weapon ${id}`;
                  const bp = dc?.weapon?.buildPoint ?? 0;
                  return (
                    <div key={id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate min-w-0">{idx === 0 ? '★ ' : '↳ '}{name}</span>
                      <span className="text-cs-dim shrink-0">{bp} BP</span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute -top-3 -right-3 bg-cs-surface text-cs-deep rounded-full p-1 shadow-lg hover:bg-cs-raised z-10"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <CardImage cardNumber={cardNumber} cardType="extra" cardName={system.name} size="full" className="rounded-xl shadow-2xl max-h-[90vh] w-auto" />
          </div>
        </div>
      )}
    </article>
  );
}

const DeckListing: NextPage<IDeckListingPageProps> = ({ deck }) => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [paginatedDeck, setPaginatedDeck] = useState<IDeck>(deck);
  const [currentCount, setCurrentCount] = useState(deck._count?.deckCards || 0);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteDeck = async () => {
    if (!confirm(`Delete "${deck.title}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/decks/${deck.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.msg || 'Failed to delete deck');
        return;
      }
      router.push('/decks');
    } catch {
      alert('Failed to delete deck');
    } finally {
      setIsDeleting(false);
    }
  };

  // Sync state whenever getServerSideProps returns a fresh deck (e.g. after router.replace)
  useEffect(() => {
    setPaginatedDeck(deck);
    setCurrentCount(deck._count?.deckCards || 0);
  }, [deck]);

  // Check if current user owns this deck
  const isOwner = session?.user?.id === deck.userId;
  const isAdmin = session?.user?.isAdmin;

  const loadMore = () => {
    const totalCards = paginatedDeck._count?.deckCards || 0;
    if (currentCount < totalCards - 20) {
      setCurrentCount(currentCount + 20);
    } else {
      setCurrentCount(currentCount + (totalCards - currentCount));
    }
  };

  // Re-fetch when the user clicks "Show more" to paginate
  useEffect(() => {
    if (!router.isReady || !router.query.id) return;

    const fetchDeck = async () => {
      try {
        const response = await fetch(`/api/decks/cards`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: router.query.id }),
        });

        if (!response.ok) {
          window.bus.publish("alert", {
            type: "error",
            message: response.statusText,
          });
          return;
        }

        const freshDeck = await response.json();
        setPaginatedDeck(freshDeck);
      } catch (error) {
        window.bus.publish("alert", {
          type: "error",
          message: error,
        });
      }
    };

    fetchDeck();
  }, [currentCount, router.isReady, router.query.id]);

  return (
    <>
      {deck.coverImage && (
        <div className="w-full h-48 sm:h-64 relative overflow-hidden bg-cs-raised">
          <img
            src={deck.coverImage}
            alt={`${deck.title} cover art`}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <section className="min-h-96 py-10 flex items-center justify-center">
        <div className="text-center">
          <h1 className="w-full mx-auto text-5xl sm:text-7xl font-bold">
            {deck.title}
          </h1>
          <p className="sm:w-1/2 w-full py-4 mx-auto">{deck.description}</p>
          <div className="mt-6 flex gap-4 justify-center flex-wrap">
            {isOwner && (
              <>
                <button
                  onClick={() => router.push(`/deck-builder?deckId=${deck.id}`)}
                  className="bg-primary text-white font-bold px-6 py-3 rounded hover:opacity-80 transition-opacity"
                >
                  ✏️ Edit Deck
                </button>
                <button
                  onClick={() => router.push(`/deck-builder`)}
                  className="bg-green-600 text-white font-bold px-6 py-3 rounded hover:opacity-80 transition-opacity"
                >
                  ➕ Create New Deck
                </button>
                <button
                  type="button"
                  onClick={() => router.push(`/deck-builder?cloneFrom=${deck.id}`)}
                  className="bg-cs-blue text-white font-bold px-6 py-3 rounded hover:opacity-80 transition-opacity"
                >
                  Duplicate Deck
                </button>
                <button
                  onClick={handleDeleteDeck}
                  disabled={isDeleting}
                  className="bg-red-600 text-white font-bold px-6 py-3 rounded hover:opacity-80 transition-opacity disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting…' : '🗑️ Delete Deck'}
                </button>
              </>
            )}
            {!isOwner && status === "authenticated" && (
              <button
                type="button"
                onClick={() => router.push(`/deck-builder?cloneFrom=${deck.id}`)}
                className="bg-cs-blue text-white font-bold px-6 py-3 rounded hover:opacity-80 transition-opacity"
              >
                Clone Deck
              </button>
            )}
            <ExportMenu deck={paginatedDeck as unknown as DeckWithCards} />
            <LikeButton deckId={deck.id} initialLikes={deck.likes} />
            {isAdmin && (
              <button
                onClick={async () => {
                  if (!confirm('Admin: Delete this deck? This cannot be undone.')) return;
                  const res = await fetch(`/api/admin/decks/${deck.id}`, { method: 'DELETE' });
                  if (!res.ok) { alert('Admin delete failed'); return; }
                  router.push('/admin/content');
                }}
                className="text-xs px-3 py-1.5 rounded bg-red-900/30 border border-red-700/40 text-red-300 hover:bg-red-900/50 transition-colors"
              >
                Admin: Delete Deck
              </button>
            )}
          </div>
        </div>
      </section>
      <section>
        <div className="text-center text-cs-ghost text-sm mb-4">
          <span className="font-semibold">Pilot Rank {paginatedDeck.pilotRank}</span>
          <span className="mx-2 text-cs-dim">•</span>
          <span>{paginatedDeck.totalBuildPoints}/750 BP</span>
          <span className="mx-2 text-cs-dim">•</span>
          <span className={`font-semibold ${paginatedDeck.isLegal ? 'text-green-600' : 'text-red-500'}`}>
            {paginatedDeck.isLegal ? '✓ Legal' : '✗ Invalid'}
          </span>
          <span className="mx-2 text-cs-dim">•</span>
          <span>{(paginatedDeck.deckCards || []).filter((dc: any) => dc.cardType !== 'extra').length} cards</span>
        </div>
        <div className="pb-8 grid grid-cols-1 lg:grid-cols-3 sm:grid-cols-2 gap-4">
          {(paginatedDeck.deckCards || []).map((deckCard: any, index: number) => {
            const cardTypeMap: Record<string, any> = {
              weapon: deckCard.weapon,
              attack: deckCard.attack,
              sub_system: deckCard.subSystem,
              skill: deckCard.skill,
              terrain: deckCard.terrain,
            };
            const actualCard = cardTypeMap[deckCard.cardType];
            if (!actualCard) return null;
            const cardWithType: ICardWithType = { cardType: deckCard.cardType, card: actualCard };
            const qty = deckCard.quantity ?? 1;
            return (
              <div key={index}>
                <BotsAndAcesCard cardWithType={cardWithType} quantity={qty} />
              </div>
            );
          })}
          {(() => {
            const rawSystems = (paginatedDeck as any).weaponSystems;
            if (!rawSystems) return null;
            let systems: any[] = [];
            try {
              systems = typeof rawSystems === 'string' ? JSON.parse(rawSystems) : (Array.isArray(rawSystems) ? rawSystems : []);
            } catch { return null; }
            return systems.map((system: any) => {
              const allIds: number[] = [system.primaryWeaponId, ...((system.subWeaponIds as any[]) ?? [])];
              const durabilities = allIds.map((wid: number) => {
                const dc = (paginatedDeck.deckCards || []).find((d: any) => d.cardType === 'weapon' && d.weapon?.id === wid);
                return (dc as any)?.weapon?.durability ?? 0;
              });
              const cardNumber = getSystemCardNumber(system.type, durabilities);
              return (
                <div key={system.id}>
                  <WeaponSystemCard
                    system={system}
                    deckCards={paginatedDeck.deckCards || []}
                    cardNumber={cardNumber}
                    allSystems={systems}
                  />
                </div>
              );
            });
          })()}
        </div>
        {currentCount < (paginatedDeck._count?.deckCards || 0) && (
          <div className="py-8 flex items-center justify-center">
            <button
              className="bg-primary font-semibold text-white py-2 px-4 rounded hover:opacity-80 disabled:bg-cs-surface disabled:cursor-not-allowed"
              type="button"
              onClick={loadMore}
              disabled={currentCount - (paginatedDeck._count?.deckCards || 0) == 0}
              aria-disabled={currentCount - (paginatedDeck._count?.deckCards || 0) == 0}
            >
              Show more
            </button>
          </div>
        )}
      </section>
      <section className="max-w-3xl mx-auto px-4 pb-12">
        <h2 className="text-2xl font-bold text-center mb-6">Deck Statistics</h2>
        <DeckStats deckId={deck.id} />
      </section>
    </>
  );
};

export default DeckListing;

export async function getServerSideProps(context: any) {
  const deck_id = context.params.id;
  const token = await getToken({ req: context.req, cookieName: 'next-auth.session-token' });

  const deck = await prisma.deck.findFirst({
    where: { id: deck_id },
    include: {
      deckCards: {
        include: DECK_CARD_RELATIONS,
      },
      supportUnitSlots: {
        include: { loadout: true },
        orderBy: [{ cardNumber: 'asc' }, { slotIndex: 'asc' }],
      },
      _count: {
        select: { deckCards: true },
      },
    },
  });

  if (!deck) {
    return { notFound: true };
  }

  if (deck.isHidden && !(token as any)?.isAdmin) {
    return { notFound: true };
  }

  return {
    props: { deck: JSON.parse(JSON.stringify(deck)) },
  };
}
