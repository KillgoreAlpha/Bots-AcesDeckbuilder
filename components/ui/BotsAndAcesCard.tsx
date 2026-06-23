import { FunctionComponent, useState, useEffect } from "react";
import { ICardWithType, IWeapon, IAttack, ISubSystem, ISkill, ITerrain, IExtra } from "../../interfaces/app.interface";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import CardImage from "./CardImage";
import { getSubtypeTags, getSubtypeTagStyle } from "../../lib/cardTagUtils";
import { useCardTooltip, TooltipCard } from "./CardTooltip";

interface IBotsAndAcesCardProps {
  cardWithType: ICardWithType;
  handleDelete?: (cardType: string, cardId: number) => void;
  handleAddToDeck?: (cardType: string, cardId: number, cardNumber: string) => void;
  relatedCard?: TooltipCard;
  quantity?: number;
}

export const BotsAndAcesCard: FunctionComponent<IBotsAndAcesCardProps> = ({
  cardWithType,
  handleDelete,
  handleAddToDeck,
  relatedCard,
  quantity,
}) => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { cardType, card } = cardWithType;
  const [isFlipped, setIsFlipped] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const { showTooltip, hideTooltip } = useCardTooltip();

  const showCardControls =
    status === "authenticated" &&
    !!handleAddToDeck;

  const getCardTypeColor = (type: string): string => {
    const colors = {
      weapon: "bg-red-600",
      attack: "bg-orange-600",
      sub_system: "bg-cs-blue",
      skill: "bg-green-600",
      terrain: "bg-purple-600",
      extra: "bg-cs-panel0",
    };
    return colors[type as keyof typeof colors] || "bg-cs-muted";
  };

  const getCardTypeLabel = (type: string): string => {
    const labels = {
      weapon: "Weapon",
      attack: "Attack",
      sub_system: "Sub-System",
      skill: "Skill",
      terrain: "Terrain",
      extra: "Extra",
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getBuildPointCost = (): number => {
    switch (cardType) {
      case 'weapon':
        return (card as IWeapon).buildPoint || 0;
      case 'sub_system':
        return (card as ISubSystem).cost || 0;
      case 'attack':
        return (card as IAttack).cost || 0;
      case 'skill':
        return (card as ISkill).cost || 0;
      default:
        return 0;
    }
  };

  const formatRange = (minRange: string | null | undefined, maxRange: string | null | undefined, type: string | null | undefined): string => {
    // Shield weapons always have N/A range regardless of stored values
    if (type?.toLowerCase() === 'shield') {
      return 'N/A';
    }

    // Universal attacks with no stored range cover melee and 0-3
    if (type?.toLowerCase() === 'universal' && !minRange && !maxRange) {
      return 'M/0-3';
    }

    // Check if it's a melee type by type field or by range values
    if (type?.toLowerCase() === 'melee' ||
        minRange?.toLowerCase() === 'melee' ||
        maxRange?.toLowerCase() === 'melee' ||
        (minRange === '0' && maxRange === '0')) {
      return 'M';
    }
    
    // If both are null/undefined, return N/A
    if (!minRange && !maxRange) {
      return 'N/A';
    }
    
    // Remove "Range" prefix if present and format as min-max
    const cleanMin = minRange?.replace(/^Range\s*/i, '').trim();
    const cleanMax = maxRange?.replace(/^Range\s*/i, '').trim();

    // If min and max are the same value (e.g. "Range 3"-"Range 3"), display as single number
    if (cleanMin && cleanMax && cleanMin === cleanMax) {
      return cleanMin;
    }
    
    // Handle cases where one or both values exist
    if (cleanMin && cleanMax) {
      return `${cleanMin}-${cleanMax}`;
    } else if (cleanMin && !cleanMax) {
      return cleanMin;
    } else if (!cleanMin && cleanMax) {
      return cleanMax;
    }
    
    return 'N/A';
  };

  const renderCardSpecificInfo = () => {
    switch (cardType) {
      case 'weapon':
        const weapon = card as IWeapon;
        // Strip "Range " prefix from stored range values to get clean numeric values
        const cleanWeaponMin = weapon.minRange?.replace(/^Range\s*/i, '').trim();
        const cleanWeaponMax = weapon.maxRange?.replace(/^Range\s*/i, '').trim();
        // Determine weapon type from available data
        const weaponType = weapon.type || weapon.additionalType ||
          (cleanWeaponMin === '0' && cleanWeaponMax === '0' ? 'Melee' :
           weapon.minRange?.toLowerCase() === 'melee' || weapon.maxRange?.toLowerCase() === 'melee' ? 'Melee' : 'Ranged');
        
        return (
          <div className="grid grid-cols-2 gap-2 text-sm [&>div]:min-w-0 [&>div]:break-words">
            <div><strong>Attribute:</strong> {weapon.attribute || 'N/A'}</div>
            <div><strong>Type:</strong> {weaponType}</div>
            <div><strong>Range:</strong> {formatRange(weapon.minRange, weapon.maxRange, weaponType)}</div>
            <div><strong>Damage:</strong> {weapon.damage || 'N/A'}</div>
            <div><strong>Durability:</strong> {weapon.durability || 'N/A'}</div>
            <div><strong>Classes:</strong> {[weapon.class1, weapon.class2, weapon.class3].filter(Boolean).join(', ') || 'N/A'}</div>
          </div>
        );

      case 'attack':
        const attack = card as IAttack;
        // type1 contains the attack class ('Melee' or 'Ranged') — use it for range display
        // attackType contains the category ('Special Attack', 'Standard Attack', etc.)
        return (
          <div className="grid grid-cols-2 gap-2 text-sm [&>div]:min-w-0 [&>div]:break-words">
            <div><strong>Base Weapon:</strong> {attack.baseWeapon || 'N/A'}</div>
            <div><strong>Category:</strong> {attack.attackType || 'N/A'}</div>
            <div><strong>Class:</strong> {attack.type1 || (attack.type2 ? `${attack.type2}` : 'N/A')}</div>
            <div><strong>Attribute:</strong> {attack.attribute || 'N/A'}</div>
            <div><strong>Range:</strong> {formatRange(attack.minRange, attack.maxRange, attack.type1)}</div>
            <div><strong>Damage:</strong> {attack.primaryDamage || 'N/A'}{attack.secondaryDamage ? `/${attack.secondaryDamage}` : ''}</div>
            <div><strong>Timing:</strong> {attack.timing || 'N/A'}</div>
            <div><strong>Rank:</strong> {attack.rank || 'N/A'}</div>
          </div>
        );

      case 'sub_system':
        const subSystem = card as ISubSystem;
        return (
          <div className="grid grid-cols-2 gap-2 text-sm [&>div]:min-w-0 [&>div]:break-words">
            <div><strong>Type:</strong> {subSystem.type || 'N/A'}</div>
            <div><strong>Durability:</strong> {subSystem.durability || 'N/A'}</div>
            <div><strong>Uptime:</strong> {subSystem.uptime || 'N/A'}</div>
            <div className="col-span-2"><strong>Requirement:</strong> {subSystem.requirement || 'None'}</div>
          </div>
        );

      case 'skill':
        const skill = card as ISkill;
        return (
          <div className="grid grid-cols-2 gap-2 text-sm [&>div]:min-w-0 [&>div]:break-words">
            <div><strong>Rank:</strong> {skill.rank || 'N/A'}</div>
            <div><strong>Type:</strong> {skill.type || 'N/A'}</div>
            <div><strong>Timing:</strong> {skill.timing || 'N/A'}</div>
          </div>
        );

      case 'terrain':
        const terrain = card as ITerrain;
        return (
          <div className="grid grid-cols-2 gap-2 text-sm [&>div]:min-w-0 [&>div]:break-words">
            <div><strong>Tile Allotment:</strong> {terrain.tileAllotment || 'N/A'}</div>
          </div>
        );

      case 'extra':
        const extra = card as IExtra;
        return (
          <div className="grid grid-cols-2 gap-2 text-sm [&>div]:min-w-0 [&>div]:break-words">
            {extra.type && <div><strong>Type:</strong> {extra.type}</div>}
            {extra.deck && <div><strong>Deck:</strong> {extra.deck}</div>}
            {extra.durability != null && <div><strong>Durability:</strong> {extra.durability}</div>}
          </div>
        );

      default:
        return null;
    }
  };


  const buildPointCost = getBuildPointCost();
  const subtypeTags = getSubtypeTags(cardType, card as Record<string, any>);
  const isDoubleSided = cardType === 'extra' && !!(card as IExtra).doubleSided;
  const displayCardNumber = isDoubleSided && isFlipped ? `${card.cardNumber}Back` : card.cardNumber;

  return (
    <article className="max-w-[324px] my-4 mx-auto">

      <div className="bg-cs-surface p-3 rounded-xl shadow-lg border-l-2 border-l-primary">
        {/* Card Header */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-1 items-center">
              <span className={`${getCardTypeColor(cardType)} text-white text-xs font-bold py-1 px-2 rounded`}>
                {getCardTypeLabel(cardType)}
              </span>
              {subtypeTags.map(tag => {
                const style = getSubtypeTagStyle(tag);
                if (!style) return null;
                return (
                  <span key={tag} style={{ background: style.background, color: style.color }} className="text-xs font-bold py-1 px-2 rounded">
                    {tag}
                  </span>
                );
              })}
            </div>
            <h3 className="text-white font-bold text-lg mt-1">
              {card.cardName}
              {quantity != null && quantity > 1 && (
                <span className="ml-1.5 text-cs-dim font-normal text-base">×{quantity}</span>
              )}
            </h3>
          </div>
          <div className="text-right shrink-0 ml-2">
            {buildPointCost > 0 && (
              <div className="bg-yellow-500 text-black font-bold py-1 px-2 rounded text-sm whitespace-nowrap">
                {buildPointCost} BP
              </div>
            )}
            <p className="text-cs-dim text-sm mt-1">#{card.cardNumber}</p>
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
          onMouseEnter={relatedCard ? () => showTooltip(relatedCard) : undefined}
          onMouseLeave={relatedCard ? hideTooltip : undefined}
        >
          <CardImage
            cardNumber={displayCardNumber}
            cardName={card.cardName}
            cardType={cardType}
            size="card"
            className="w-full"
          />
          {isDoubleSided && (
            <button
              onClick={(e) => { e.stopPropagation(); setIsFlipped(f => !f); }}
              className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full p-1.5 transition-colors"
              title="Flip card"
              aria-label="Flip card"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          )}
        </div>

        {/* Card Details */}
        <div className="bg-cs-raised p-3 rounded overflow-hidden">
          {renderCardSpecificInfo()}
          
          {/* Effect Text */}
          {(card as any).effect && (
            <div className="mt-3 pt-2 border-t border-cs-border">
              <strong className="text-sm">Effect:</strong>
              <p className="text-xs mt-1 text-cs-ghost">{(card as any).effect}</p>
            </div>
          )}
          
          {(card as any).effectKeyword && (
            <div className="mt-3 pt-2 border-t border-cs-border">
              <strong className="text-sm">Keywords:</strong>
              <p className="text-xs mt-1 text-cs-ghost">{(card as any).effectKeyword}</p>
            </div>
          )}
        </div>

        {showCardControls && (
          <button
            onClick={() => handleAddToDeck?.(cardType, card.id, card.cardNumber)}
            className="mt-3 w-full flex items-center justify-center bg-cs-blue hover:bg-cs-blue active:bg-cs-blue rounded-lg py-2 transition-colors"
            title="Add to deck"
            aria-label="Add to deck"
          >
            <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        )}
      </div>
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Card image enlarged"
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
            <CardImage
              cardNumber={displayCardNumber}
              cardName={card.cardName}
              cardType={cardType}
              size="full"
              className="rounded-xl shadow-2xl max-h-[90vh] w-auto"
            />
          </div>
        </div>
      )}
    </article>
  );
};