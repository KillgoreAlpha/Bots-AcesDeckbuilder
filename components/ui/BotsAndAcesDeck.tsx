import { FunctionComponent } from "react";
import { ICardWithType } from "../../interfaces/app.interface";
import { BotsAndAcesCard } from "./BotsAndAcesCard";

interface IBotsAndAcesDeckProps {
  pilotDeckCards: ICardWithType[];
  weaponsDeckCards: ICardWithType[];
  terrainCard: ICardWithType | null;
  pilotLevel: number;
  buildPoints: {
    current: number;
    maximum: number;
    remaining: number;
  };
  skillRanks?: {
    used: { S: number; A: number; B: number; C: number; D: number };
    available: { S: number; A: number; B: number; C: number; D: number };
  };
  onRemoveCard?: (section: 'pilot' | 'weapons' | 'terrain', cardType: string, cardId: number) => void;
  onAddCard?: (section: 'pilot' | 'weapons' | 'terrain', cardType: string, cardId: number) => void;
}

export const BotsAndAcesDeck: FunctionComponent<IBotsAndAcesDeckProps> = ({
  pilotDeckCards,
  weaponsDeckCards,
  terrainCard,
  pilotLevel,
  buildPoints,
  skillRanks,
  onRemoveCard,
  onAddCard
}) => {
  const handleRemoveCard = (cardType: string, cardId: number, section: 'pilot' | 'weapons' | 'terrain') => {
    onRemoveCard?.(section, cardType, cardId);
  };

  const renderDeckSection = (
    title: string,
    cards: ICardWithType[],
    section: 'pilot' | 'weapons' | 'terrain',
    maxCards?: number,
    description?: string
  ) => (
    <div className="bg-cs-surface rounded-lg p-4 mb-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-xl font-bold text-white">{title}</h3>
          {description && <p className="text-cs-dim text-sm">{description}</p>}
        </div>
        <div className="text-white">
          {maxCards ? (
            <span className={`text-lg font-semibold ${
              cards.length === maxCards 
                ? 'text-green-400' 
                : cards.length > maxCards 
                  ? 'text-red-400' 
                  : 'text-yellow-400'
            }`}>
              {cards.length}/{maxCards}
            </span>
          ) : (
            <span className="text-lg font-semibold text-blue-400">
              {cards.length} cards
            </span>
          )}
        </div>
      </div>
      
      {cards.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((cardWithType, index) => (
            <div key={`${cardWithType.cardType}-${cardWithType.card.id}-${index}`} className="relative">
              <BotsAndAcesCard
                cardWithType={cardWithType}
                handleDelete={(cardType, cardId) => handleRemoveCard(cardType, cardId, section)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-cs-dim">
          <p>No cards in this section</p>
        </div>
      )}
    </div>
  );

  const getSkillRankDisplay = () => {
    if (!skillRanks) return null;
    
    const ranks = ['S', 'A', 'B', 'C', 'D'] as const;
    
    return (
      <div className="bg-cs-raised rounded p-3 mb-4">
        <h4 className="text-white font-semibold mb-2">Skill Ranks (Level {pilotLevel})</h4>
        <div className="grid grid-cols-5 gap-2">
          {ranks.map(rank => (
            <div key={rank} className="text-center">
              <div className="text-white font-bold">{rank}</div>
              <div className={`text-sm ${
                skillRanks.used[rank] <= skillRanks.available[rank] 
                  ? 'text-green-400' 
                  : 'text-red-400'
              }`}>
                {skillRanks.used[rank]}/{skillRanks.available[rank]}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4">
      {/* Deck Summary Header */}
      <div className="bg-cs-deep rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Build Points */}
          <div className="text-center">
            <h3 className="text-white font-semibold mb-2">Build Points</h3>
            <div className={`text-2xl font-bold ${
              buildPoints.current <= buildPoints.maximum 
                ? buildPoints.remaining < 100 
                  ? 'text-yellow-400' 
                  : 'text-green-400'
                : 'text-red-400'
            }`}>
              {buildPoints.current}/{buildPoints.maximum}
            </div>
            <div className="text-cs-dim text-sm">
              {buildPoints.remaining} remaining
            </div>
          </div>
          
          {/* Pilot Level */}
          <div className="text-center">
            <h3 className="text-white font-semibold mb-2">Pilot Level</h3>
            <div className="text-2xl font-bold text-blue-400">
              {pilotLevel}
            </div>
            <div className="text-cs-dim text-sm">
              {(pilotLevel - 1) * 30} BP spent
            </div>
          </div>
          
          {/* Deck Status */}
          <div className="text-center">
            <h3 className="text-white font-semibold mb-2">Deck Status</h3>
            <div className={`text-xl font-bold ${
              pilotDeckCards.length === 60 && terrainCard && buildPoints.current <= buildPoints.maximum
                ? 'text-green-400' 
                : 'text-red-400'
            }`}>
              {pilotDeckCards.length === 60 && terrainCard && buildPoints.current <= buildPoints.maximum 
                ? 'LEGAL' 
                : 'ILLEGAL'
              }
            </div>
          </div>
        </div>
        
        {/* Skill Ranks Display */}
        {getSkillRankDisplay()}
      </div>

      {/* Pilot Deck */}
      {renderDeckSection(
        "Pilot Deck", 
        pilotDeckCards, 
        'pilot',
        60,
        "Contains Skills, Standard Attacks, Special Attacks, and Ace Special Attacks"
      )}

      {/* Weapons Deck */}
      {renderDeckSection(
        "Weapons Deck", 
        weaponsDeckCards, 
        'weapons',
        undefined,
        "Contains purchased Weapons, Duplicates, and Status cards (auto-generated)"
      )}

      {/* Terrain */}
      <div className="bg-cs-surface rounded-lg p-4 mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xl font-bold text-white">Terrain</h3>
            <p className="text-cs-dim text-sm">Exactly 1 terrain card required</p>
          </div>
          <div className="text-white">
            <span className={`text-lg font-semibold ${
              terrainCard ? 'text-green-400' : 'text-red-400'
            }`}>
              {terrainCard ? '1/1' : '0/1'}
            </span>
          </div>
        </div>
        
        {terrainCard ? (
          <div className="flex justify-center">
            <BotsAndAcesCard
              cardWithType={terrainCard}
              handleDelete={(cardType, cardId) => handleRemoveCard(cardType, cardId, 'terrain')}
            />
          </div>
        ) : (
          <div className="text-center py-8 text-cs-dim border-2 border-dashed border-cs-border rounded">
            <p>No terrain card selected</p>
            <p className="text-sm mt-1">Click to select a terrain card</p>
          </div>
        )}
      </div>

      {/* Auto-Generated Cards Info */}
      <div className="bg-blue-900/50 rounded-lg p-4">
        <h4 className="text-blue-200 font-semibold mb-2">Auto-Generated Cards</h4>
        <div className="text-blue-100 text-sm space-y-1">
          <p><strong>Weapons Deck:</strong> 2 Duplicate cards + 6 Status cards are automatically included</p>
          <p><strong>Status Cards:</strong> Flanking, Overrun, Runaway, Strafing, Reserve Power, Bot Rush/Withdraw</p>
          <p><strong>Special Attacks:</strong> Each purchased Weapon grants 1 corresponding Special Attack for the Pilot Deck</p>
        </div>
      </div>
    </div>
  );
};