import React, { useState, useEffect } from 'react';
import { PilotLevelSelector } from '../ui/PilotLevelSelector';
import { BuildPointBudget } from '../ui/BuildPointBudget';

// Simple SVG icons
const Zap = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const Cog = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const Search = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const Plus = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const Minus = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
  </svg>
);

const Filter = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
  </svg>
);

interface WeaponCard {
  id: number;
  cardNumber: string;
  cardName: string;
  type: string;
  additionalType?: string;
  buildPoint: number;
  range?: string;
  damage?: number;
  shots?: number;
  description?: string;
  modifier?: string;
}

interface SubSystemCard {
  id: number;
  cardNumber: string;
  cardName: string;
  type: string;
  cost: number;
  description?: string;
  effect?: string;
  isFrameSubSystem?: boolean;
  isSubFrame?: boolean;
}

interface SelectedCard {
  card: WeaponCard | SubSystemCard;
  quantity: number;
  cardType: 'weapon' | 'sub_system';
}

interface BotCreationPhaseProps {
  weapons: WeaponCard[];
  subSystems: SubSystemCard[];
  selectedCards: SelectedCard[];
  pilotRank: number;
  onPilotRankChange: (rank: number) => void;
  onCardAdd: (card: WeaponCard | SubSystemCard, cardType: 'weapon' | 'sub_system') => void;
  onCardRemove: (card: WeaponCard | SubSystemCard, cardType: 'weapon' | 'sub_system') => void;
  onQuantityChange: (card: WeaponCard | SubSystemCard, cardType: 'weapon' | 'sub_system', quantity: number) => void;
  className?: string;
}

export const BotCreationPhase: React.FC<BotCreationPhaseProps> = ({
  weapons,
  subSystems,
  selectedCards,
  pilotRank,
  onPilotRankChange,
  onCardAdd,
  onCardRemove,
  onQuantityChange,
  className = ""
}) => {
  const [activeTab, setActiveTab] = useState<'weapons' | 'sub_systems'>('weapons');
  const [searchTerm, setSearchTerm] = useState('');
  const [weaponTypeFilter, setWeaponTypeFilter] = useState<string>('all');
  const [subSystemTypeFilter, setSubSystemTypeFilter] = useState<string>('all');
  const [buildPointRange, setBuildPointRange] = useState<[number, number]>([0, 500]);

  // Calculate current build points
  const weaponBP = selectedCards
    .filter(sc => sc.cardType === 'weapon')
    .reduce((sum, sc) => sum + ((sc.card as WeaponCard).buildPoint * sc.quantity), 0);
  
  const subSystemBP = selectedCards
    .filter(sc => sc.cardType === 'sub_system')
    .reduce((sum, sc) => sum + ((sc.card as SubSystemCard).cost * sc.quantity), 0);
  
  const pilotBP = pilotRank * 27;
  const totalBP = weaponBP + subSystemBP + pilotBP;

  // Get unique types for filtering
  const weaponTypes = ['all', ...Array.from(new Set(weapons.map(w => w.type)))];
  const subSystemTypes = ['all', ...Array.from(new Set(subSystems.map(s => s.type)))];

  // Filter cards based on current tab and search/filter criteria
  const getFilteredCards = () => {
    if (activeTab === 'weapons') {
      return weapons.filter(weapon => {
        const matchesSearch = weapon.cardName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             weapon.cardNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             weapon.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = weaponTypeFilter === 'all' || weapon.type === weaponTypeFilter;
        const matchesBuildPoints = weapon.buildPoint >= buildPointRange[0] && weapon.buildPoint <= buildPointRange[1];
        return matchesSearch && matchesType && matchesBuildPoints;
      });
    } else {
      return subSystems.filter(subSystem => {
        const matchesSearch = subSystem.cardName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             subSystem.cardNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             subSystem.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = subSystemTypeFilter === 'all' || subSystem.type === subSystemTypeFilter;
        const matchesBuildPoints = subSystem.cost >= buildPointRange[0] && subSystem.cost <= buildPointRange[1];
        return matchesSearch && matchesType && matchesBuildPoints;
      });
    }
  };

  const filteredCards = getFilteredCards();

  // Get quantity for a specific card
  const getCardQuantity = (card: WeaponCard | SubSystemCard, cardType: 'weapon' | 'sub_system') => {
    const selected = selectedCards.find(sc => sc.card.id === card.id && sc.cardType === cardType);
    return selected?.quantity || 0;
  };

  // Check if we can add more of a card (build point and copy limit constraints)
  const canAddCard = (card: WeaponCard | SubSystemCard, cardType: 'weapon' | 'sub_system') => {
    const cardBP = cardType === 'weapon' ? (card as WeaponCard).buildPoint : (card as SubSystemCard).cost;
    const wouldExceedBP = totalBP + cardBP > 750;
    
    const currentQuantity = getCardQuantity(card, cardType);
    
    // Copy limits: Weapons can have multiple, Sub-Systems generally 1 (except Support Units and Hazards)
    let maxCopies = cardType === 'weapon' ? 10 : 1; // Reasonable weapon limit
    if (cardType === 'sub_system') {
      const subSystem = card as SubSystemCard;
      if (subSystem.type === 'Support Unit' || subSystem.type === 'Hazard') {
        maxCopies = 10; // Allow multiple
      }
    }
    
    return !wouldExceedBP && currentQuantity < maxCopies;
  };

  return (
    <div className={`bg-cs-surface rounded-lg border border-cs-border ${className}`}>
      {/* Header */}
      <div className="border-b border-cs-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-cs-fg mb-2">Bot Creation</h2>
            <p className="text-cs-ghost">
              Build your Bot by selecting weapons, sub-systems, and setting your pilot level. 
              Manage your 750 BP budget carefully.
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-cs-blue">{totalBP}/750</div>
              <div className="text-sm text-cs-ghost">Build Points</div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Pilot Level Selection */}
        <div className="bg-cs-surface border border-cs-border rounded-lg p-4">
          <PilotLevelSelector
            selectedLevel={pilotRank}
            onLevelChange={onPilotRankChange}
          />
        </div>

        {/* Build Point Budget Display */}
        <BuildPointBudget
          currentBuildPoints={totalBP}
          maxBuildPoints={750}
          pilotLevelCost={pilotBP}
          showBreakdown={true}
        />

        {/* Selected Cards Summary */}
        {selectedCards.length > 0 && (
          <div className="bg-cs-panel border border-cs-border rounded-lg p-4">
            <h3 className="text-lg font-semibold text-cs-fg mb-3">
              Selected Cards ({selectedCards.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedCards.map((selectedCard, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-cs-surface rounded-lg border border-cs-border">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-cs-fg truncate">
                      {selectedCard.card.cardName}
                    </div>
                    <div className="text-sm text-cs-ghost">
                      {selectedCard.card.cardNumber} • {selectedCard.cardType === 'weapon' ? 
                        `${(selectedCard.card as WeaponCard).buildPoint} BP` : 
                        `${(selectedCard.card as SubSystemCard).cost} BP`}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onCardRemove(selectedCard.card, selectedCard.cardType)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                      disabled={selectedCard.quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-medium w-8 text-center">
                      {selectedCard.quantity}
                    </span>
                    <button
                      onClick={() => onCardAdd(selectedCard.card, selectedCard.cardType)}
                      className="p-1 text-green-600 hover:bg-green-50 rounded"
                      disabled={!canAddCard(selectedCard.card, selectedCard.cardType)}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Card Selection Tabs */}
        <div className="border border-cs-border rounded-lg">
          <div className="border-b border-cs-border">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('weapons')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'weapons'
                    ? 'border-cs-blue text-cs-blue'
                    : 'border-transparent text-cs-dim hover:text-cs-ghost hover:border-cs-border'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Zap className="h-4 w-4" />
                  <span>Weapons ({weapons.length})</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('sub_systems')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'sub_systems'
                    ? 'border-cs-blue text-cs-blue'
                    : 'border-transparent text-cs-dim hover:text-cs-ghost hover:border-cs-border'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Cog className="h-4 w-4" />
                  <span>Sub-Systems ({subSystems.length})</span>
                </div>
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Search and Filter Controls */}
            <div className="mb-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:space-x-4 space-y-4 lg:space-y-0">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-cs-dim" />
                  <input
                    type="text"
                    placeholder={`Search ${activeTab === 'weapons' ? 'weapons' : 'sub-systems'}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-cs-dim" />
                  <select
                    value={activeTab === 'weapons' ? weaponTypeFilter : subSystemTypeFilter}
                    onChange={(e) => {
                      if (activeTab === 'weapons') {
                        setWeaponTypeFilter(e.target.value);
                      } else {
                        setSubSystemTypeFilter(e.target.value);
                      }
                    }}
                    className="border border-cs-border rounded-lg px-3 py-2 bg-cs-surface focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {(activeTab === 'weapons' ? weaponTypes : subSystemTypes).map(type => (
                      <option key={type} value={type}>
                        {type === 'all' ? 'All Types' : type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-cs-ghost whitespace-nowrap">BP Range:</span>
                  <input
                    type="number"
                    placeholder="Min"
                    value={buildPointRange[0]}
                    onChange={(e) => setBuildPointRange([parseInt(e.target.value) || 0, buildPointRange[1]])}
                    className="w-20 px-2 py-1 border border-cs-border rounded text-sm"
                  />
                  <span className="text-cs-dim">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={buildPointRange[1]}
                    onChange={(e) => setBuildPointRange([buildPointRange[0], parseInt(e.target.value) || 500])}
                    className="w-20 px-2 py-1 border border-cs-border rounded text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCards.map((card) => {
                // Convert tab type to card type
                const cardType: 'weapon' | 'sub_system' = activeTab === 'weapons' ? 'weapon' : 'sub_system';
                const quantity = getCardQuantity(card, cardType);
                const canAdd = canAddCard(card, cardType);
                const buildPoints = cardType === 'weapon' ? (card as WeaponCard).buildPoint : (card as SubSystemCard).cost;

                return (
                  <div key={`${cardType}-${card.id}`} className={`relative bg-cs-surface border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    quantity > 0 ? 'border-cs-blue bg-cs-panel shadow-lg' : 'border-cs-border hover:border-cs-border hover:shadow-md'
                  }`}>
                    {/* Card Content */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-cs-fg truncate">{card.cardName}</h4>
                          <p className="text-sm text-cs-ghost">{card.cardNumber}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            cardType === 'weapon' ? 'bg-cs-surface text-red-400' : 'bg-cs-surface text-cs-blue-bright'
                          }`}>
                            {cardType === 'weapon' ? 'Weapon' : 'Sub-System'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {cardType === 'weapon' && (
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div><span className="font-medium">Type:</span> {(card as WeaponCard).type}</div>
                            <div><span className="font-medium">Range:</span> {(card as WeaponCard).range || 'N/A'}</div>
                            <div><span className="font-medium">Damage:</span> {(card as WeaponCard).damage || 'N/A'}</div>
                            <div><span className="font-medium">Shots:</span> {(card as WeaponCard).shots || 'N/A'}</div>
                          </div>
                        )}
                        
                        {cardType === 'sub_system' && (
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div><span className="font-medium">Type:</span> {(card as SubSystemCard).type}</div>
                            <div><span className="font-medium">Effect:</span> {(card as SubSystemCard).effect?.substring(0, 30) || 'N/A'}...</div>
                          </div>
                        )}
                      </div>

                      {card.description && (
                        <p className="text-xs text-cs-ghost line-clamp-2">{card.description}</p>
                      )}
                    </div>
                    
                    {/* Quantity Controls */}
                    <div className="absolute top-2 right-2 flex items-center space-x-1">
                      {quantity > 0 && (
                        <button
                          onClick={() => onCardRemove(card, cardType)}
                          className="p-1 bg-red-600 text-white rounded-full hover:bg-red-700 shadow-md"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                      )}
                      
                      {quantity > 0 && (
                        <span className="px-2 py-1 bg-cs-blue text-white text-sm font-bold rounded-full shadow-md">
                          {quantity}
                        </span>
                      )}
                      
                      <button
                        onClick={() => onCardAdd(card, cardType)}
                        disabled={!canAdd}
                        className={`p-1 rounded-full shadow-md ${
                          canAdd
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-cs-muted text-white cursor-not-allowed'
                        }`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Build Point Badge */}
                    <div className="absolute bottom-2 left-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-cs-deep text-white shadow-md">
                        {buildPoints} BP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* No Results */}
            {filteredCards.length === 0 && (
              <div className="text-center py-12">
                <div className="text-cs-dim mb-4">
                  {activeTab === 'weapons' ? <Zap className="h-12 w-12 mx-auto" /> : <Cog className="h-12 w-12 mx-auto" />}
                </div>
                <h3 className="text-lg font-medium text-cs-fg mb-2">No cards found</h3>
                <p className="text-cs-ghost">
                  Try adjusting your search terms or filters.
                </p>
              </div>
            )}

            {/* Results Summary */}
            <div className="mt-6 pt-4 border-t border-cs-border text-sm text-cs-ghost">
              <div className="flex justify-between items-center">
                <span>
                  Showing {filteredCards.length} of {activeTab === 'weapons' ? weapons.length : subSystems.length} {activeTab.replace('_', '-')}
                </span>
                <span>
                  {selectedCards.filter(sc =>
                    (activeTab === 'weapons' && sc.cardType === 'weapon') ||
                    (activeTab === 'sub_systems' && sc.cardType === 'sub_system')
                  ).length} selected
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BotCreationPhase;