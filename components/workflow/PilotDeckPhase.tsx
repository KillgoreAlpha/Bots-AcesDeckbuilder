import React, { useState, useEffect } from 'react';
import { DeckValidationStatus } from '../ui/DeckValidationStatus';

// Simple SVG icons
const Target = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const Zap = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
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

const BookOpen = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

interface SkillCard {
  id: number;
  cardNumber: string;
  cardName: string;
  rank: 'S' | 'A' | 'B' | 'C' | 'D';
  cost: number;
  skillType: string;
  timing?: string;
  effect?: string;
  description?: string;
}

interface AttackCard {
  id: number;
  cardNumber: string;
  cardName: string;
  attackType: 'Standard' | 'Special' | 'Ace Special';
  rank?: 'S' | 'A' | 'B' | 'C' | 'D';
  cost: number;
  damage?: number;
  range?: string;
  timing?: string;
  effect?: string;
  description?: string;
  baseWeapon?: string;
}

interface SelectedPilotCard {
  card: SkillCard | AttackCard;
  quantity: number;
  cardType: 'skill' | 'attack';
}

interface PilotDeckPhaseProps {
  skills: SkillCard[];
  attacks: AttackCard[];
  selectedCards: SelectedPilotCard[];
  pilotRank: number;
  availableSkillRanks: Record<string, number>;
  usedSkillRanks: Record<string, number>;
  onCardAdd: (card: SkillCard | AttackCard, cardType: 'skill' | 'attack') => void;
  onCardRemove: (card: SkillCard | AttackCard, cardType: 'skill' | 'attack') => void;
  validation?: any;
  className?: string;
}

export const PilotDeckPhase: React.FC<PilotDeckPhaseProps> = ({
  skills,
  attacks,
  selectedCards,
  pilotRank,
  availableSkillRanks,
  usedSkillRanks,
  onCardAdd,
  onCardRemove,
  validation,
  className = ""
}) => {
  const [activeTab, setActiveTab] = useState<'skills' | 'attacks'>('skills');
  const [searchTerm, setSearchTerm] = useState('');
  const [rankFilter, setRankFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Calculate current pilot deck stats
  const totalCards = selectedCards.reduce((sum, sc) => sum + sc.quantity, 0);
  const skillCards = selectedCards.filter(sc => sc.cardType === 'skill').reduce((sum, sc) => sum + sc.quantity, 0);
  const attackCards = selectedCards.filter(sc => sc.cardType === 'attack').reduce((sum, sc) => sum + sc.quantity, 0);

  // Get unique types/ranks for filtering
  const skillTypes = ['all', ...Array.from(new Set(skills.map(s => s.skillType)))];
  const attackTypes = ['all', ...Array.from(new Set(attacks.map(a => a.attackType)))];
  const allRanks = ['all', 'S', 'A', 'B', 'C', 'D'];

  // Filter cards based on current tab and search/filter criteria
  const getFilteredCards = () => {
    if (activeTab === 'skills') {
      return skills.filter(skill => {
        const matchesSearch = skill.cardName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             skill.cardNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             skill.skillType.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRank = rankFilter === 'all' || skill.rank === rankFilter;
        const matchesType = typeFilter === 'all' || skill.skillType === typeFilter;
        return matchesSearch && matchesRank && matchesType;
      });
    } else {
      return attacks.filter(attack => {
        const matchesSearch = attack.cardName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             attack.cardNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             attack.attackType.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRank = rankFilter === 'all' || attack.rank === rankFilter || 
                           (rankFilter === 'none' && !attack.rank);
        const matchesType = typeFilter === 'all' || attack.attackType === typeFilter;
        return matchesSearch && matchesRank && matchesType;
      });
    }
  };

  const filteredCards = getFilteredCards();

  // Get quantity for a specific card
  const getCardQuantity = (card: SkillCard | AttackCard, cardType: 'skill' | 'attack') => {
    const selected = selectedCards.find(sc => sc.card.id === card.id && sc.cardType === cardType);
    return selected?.quantity || 0;
  };

  // Check if we can add more of a card (pilot deck size and skill rank constraints)
  const canAddCard = (card: SkillCard | AttackCard, cardType: 'skill' | 'attack') => {
    // Check pilot deck size limit (60 cards max)
    if (totalCards >= 60) return false;

    const currentQuantity = getCardQuantity(card, cardType);
    
    // Copy limits: Skills (3 max), Ace Specials (3 max), others vary
    let maxCopies = 3; // Default for skills and ace specials
    if (cardType === 'attack') {
      const attack = card as AttackCard;
      if (attack.attackType === 'Standard') {
        maxCopies = 10; // Higher limit for standard attacks
      } else if (attack.attackType === 'Special') {
        maxCopies = 1; // Special attacks usually 1 per weapon
      }
    }
    
    if (currentQuantity >= maxCopies) return false;

    // Check skill rank availability for skills and special attacks
    if (cardType === 'skill' || (cardType === 'attack' && (card as AttackCard).rank)) {
      const rank = cardType === 'skill' ? (card as SkillCard).rank : (card as AttackCard).rank;
      if (rank) {
        const currentUsed = usedSkillRanks[rank] || 0;
        const available = availableSkillRanks[rank] || 0;
        
        // Check if adding this card would exceed the rank limit
        // (accounting for rank substitution - higher ranks can substitute for lower)
        if (currentUsed + 1 > available) {
          // Try to substitute with higher ranks
          let canSubstitute = false;
          const rankOrder = ['D', 'C', 'B', 'A', 'S'];
          const currentRankIndex = rankOrder.indexOf(rank);
          
          for (let i = currentRankIndex + 1; i < rankOrder.length; i++) {
            const higherRank = rankOrder[i];
            const higherUsed = usedSkillRanks[higherRank] || 0;
            const higherAvailable = availableSkillRanks[higherRank] || 0;
            if (higherUsed < higherAvailable) {
              canSubstitute = true;
              break;
            }
          }
          
          if (!canSubstitute) return false;
        }
      }
    }
    
    return true;
  };

  const getRankColor = (rank?: string) => {
    const colors: Record<string, string> = {
      'S': 'bg-cs-surface text-primary',
      'A': 'bg-cs-surface text-red-400',
      'B': 'bg-cs-surface text-orange-400',
      'C': 'bg-cs-surface text-yellow-400',
      'D': 'bg-cs-surface text-cs-fg'
    };
    return colors[rank || ''] || 'bg-cs-surface text-cs-fg';
  };

  const getAttackTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'Standard': 'bg-cs-surface text-green-400',
      'Special': 'bg-cs-surface text-cs-blue-bright',
      'Ace Special': 'bg-cs-surface text-primary'
    };
    return colors[type] || 'bg-cs-surface text-cs-fg';
  };

  return (
    <div className={`bg-cs-surface rounded-lg border border-cs-border ${className}`}>
      {/* Header */}
      <div className="border-b border-cs-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-cs-fg mb-2">Pilot Deck Construction</h2>
            <p className="text-cs-ghost">
              Build your 60-card Pilot Deck with Skills and Attacks. Skills and Special Attacks use Skill Ranks.
            </p>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-cs-blue">{totalCards}/60</div>
              <div className="text-sm text-cs-ghost">Total Cards</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{skillCards}</div>
              <div className="text-sm text-cs-ghost">Skills</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{attackCards}</div>
              <div className="text-sm text-cs-ghost">Attacks</div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Validation Status */}
        {validation && (
          <DeckValidationStatus
            isValid={validation.isValid || false}
            errors={validation.errors || []}
            warnings={validation.warnings || []}
            showDetails={true}
          />
        )}

        {/* Skill Rank Summary */}
        <div className="bg-cs-panel border border-cs-border rounded-lg p-4">
          <h3 className="text-lg font-semibold text-cs-fg mb-3">
            Skill Rank Usage (Level {pilotRank})
          </h3>
          <div className="grid grid-cols-5 gap-4">
            {(['S', 'A', 'B', 'C', 'D'] as const).map(rank => {
              const used = usedSkillRanks[rank] || 0;
              const available = availableSkillRanks[rank] || 0;
              const percentage = available > 0 ? (used / available) * 100 : 0;
              const isOverLimit = used > available;
              
              return (
                <div key={rank} className="text-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-2 ${
                    rank === 'S' ? 'bg-purple-600 text-white' :
                    rank === 'A' ? 'bg-red-600 text-white' :
                    rank === 'B' ? 'bg-orange-600 text-white' :
                    rank === 'C' ? 'bg-yellow-600 text-black' :
                    'bg-cs-muted text-white'
                  }`}>
                    {rank}
                  </div>
                  <div className={`text-sm font-medium ${isOverLimit ? 'text-red-600' : 'text-cs-fg'}`}>
                    {used}/{available}
                  </div>
                  <div className="w-full bg-cs-raised rounded-full h-2 mt-1">
                    <div 
                      className={`h-2 rounded-full ${
                        isOverLimit ? 'bg-red-500' : 
                        percentage > 80 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Cards Summary */}
        {selectedCards.length > 0 && (
          <div className="bg-cs-panel border border-cs-border rounded-lg p-4">
            <h3 className="text-lg font-semibold text-cs-fg mb-3">
              Selected Cards ({totalCards}/60)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedCards.map((selectedCard, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-cs-surface rounded-lg border border-cs-border">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-cs-fg truncate">
                      {selectedCard.card.cardName}
                    </div>
                    <div className="text-sm text-cs-ghost flex items-center space-x-2">
                      <span>{selectedCard.card.cardNumber}</span>
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                        selectedCard.cardType === 'skill' ? 'bg-green-100 text-green-800' : 
                        getAttackTypeColor((selectedCard.card as AttackCard).attackType)
                      }`}>
                        {selectedCard.cardType === 'skill' ? 'Skill' : (selectedCard.card as AttackCard).attackType}
                      </span>
                      {(selectedCard.cardType === 'skill' || (selectedCard.card as AttackCard).rank) && (
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                          getRankColor(selectedCard.cardType === 'skill' ? 
                            (selectedCard.card as SkillCard).rank : 
                            (selectedCard.card as AttackCard).rank)
                        }`}>
                          {selectedCard.cardType === 'skill' ? 
                            (selectedCard.card as SkillCard).rank : 
                            (selectedCard.card as AttackCard).rank}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onCardRemove(selectedCard.card, selectedCard.cardType)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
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
                onClick={() => setActiveTab('skills')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'skills'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-cs-dim hover:text-cs-ghost hover:border-cs-border'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Skills ({skills.length})</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('attacks')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'attacks'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-cs-dim hover:text-cs-ghost hover:border-cs-border'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4" />
                  <span>Attacks ({attacks.length})</span>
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
                    placeholder={`Search ${activeTab}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Filter className="h-4 w-4 text-cs-dim" />
                    <select
                      value={rankFilter}
                      onChange={(e) => setRankFilter(e.target.value)}
                      className="border border-cs-border rounded-lg px-3 py-2 bg-cs-surface focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="all">All Ranks</option>
                      {allRanks.slice(1).map(rank => (
                        <option key={rank} value={rank}>Rank {rank}</option>
                      ))}
                      {activeTab === 'attacks' && <option value="none">No Rank</option>}
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <select
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                      className="border border-cs-border rounded-lg px-3 py-2 bg-cs-surface focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      {(activeTab === 'skills' ? skillTypes : attackTypes).map(type => (
                        <option key={type} value={type}>
                          {type === 'all' ? 'All Types' : type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCards.map((card) => {
                const cardType: 'skill' | 'attack' = activeTab === 'skills' ? 'skill' : 'attack';
                const quantity = getCardQuantity(card, cardType);
                const canAdd = canAddCard(card, cardType);

                return (
                  <div key={`${cardType}-${card.id}`} className={`relative bg-cs-surface border-2 rounded-lg p-4 transition-all ${
                    quantity > 0 ? 'border-cs-blue bg-cs-panel shadow-lg' : 'border-cs-border hover:border-cs-border hover:shadow-md'
                  }`}>
                    {/* Card Content */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-cs-fg truncate">{card.cardName}</h4>
                          <p className="text-sm text-cs-ghost">{card.cardNumber}</p>
                        </div>
                        <div className="flex items-center space-x-1">
                          {cardType === 'skill' ? (
                            <>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                getRankColor((card as SkillCard).rank)
                              }`}>
                                {(card as SkillCard).rank}
                              </span>
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Skill
                              </span>
                            </>
                          ) : (
                            <>
                              {(card as AttackCard).rank && (
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  getRankColor((card as AttackCard).rank)
                                }`}>
                                  {(card as AttackCard).rank}
                                </span>
                              )}
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                getAttackTypeColor((card as AttackCard).attackType)
                              }`}>
                                {(card as AttackCard).attackType}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {cardType === 'skill' && (
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div><span className="font-medium">Type:</span> {(card as SkillCard).skillType}</div>
                            <div><span className="font-medium">Cost:</span> {(card as SkillCard).cost} BP</div>
                            <div><span className="font-medium">Timing:</span> {(card as SkillCard).timing || 'N/A'}</div>
                          </div>
                        )}
                        
                        {cardType === 'attack' && (
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div><span className="font-medium">Damage:</span> {(card as AttackCard).damage || 'N/A'}</div>
                            <div><span className="font-medium">Cost:</span> {(card as AttackCard).cost} BP</div>
                            <div><span className="font-medium">Range:</span> {(card as AttackCard).range || 'N/A'}</div>
                            <div><span className="font-medium">Timing:</span> {(card as AttackCard).timing || 'N/A'}</div>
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
                        title={canAdd ? 'Add to deck' : 'Cannot add: check deck size, copy limits, or skill rank availability'}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* No Results */}
            {filteredCards.length === 0 && (
              <div className="text-center py-12">
                <div className="text-cs-dim mb-4">
                  {activeTab === 'skills' ? <BookOpen className="h-12 w-12 mx-auto" /> : <Target className="h-12 w-12 mx-auto" />}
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
                  Showing {filteredCards.length} of {activeTab === 'skills' ? skills.length : attacks.length} {activeTab}
                </span>
                <span>
                  {selectedCards.filter(sc => 
                    (activeTab === 'skills' && sc.cardType === 'skill') ||
                    (activeTab === 'attacks' && sc.cardType === 'attack')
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

export default PilotDeckPhase;