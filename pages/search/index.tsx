import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import CardImage from '../../components/ui/CardImage';
import { getSubtypeTags, getSubtypeTagStyle } from '../../lib/cardTagUtils';
import {
  debounce,
  buildQueryString,
  formatFilterDisplay,
  getActiveFiltersCount,
  clearFilter,
  clearAllFilters,
} from '../../lib/searchUtils';
import { parseQuery, SEARCH_HELP_ROWS } from '../../lib/cardSearchUtils';

function FlippableCardImage({ cardNumber, cardName, cardType, doubleSided }: { cardNumber: string; cardName?: string; cardType?: string; doubleSided?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsModalOpen(false); };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const displayNumber = doubleSided && flipped ? `${cardNumber}Back` : cardNumber;

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        aria-label="View card image"
        className="relative cursor-pointer inline-block"
        onClick={() => setIsModalOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsModalOpen(true); }}
      >
        <CardImage
          cardNumber={displayNumber}
          cardName={cardName}
          cardType={cardType}
          size="thumbnail"
        />
        {doubleSided && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setFlipped(f => !f); }}
            className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-colors"
            title="Flip card"
            aria-label="Flip card"
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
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
              className="absolute -top-3 -right-3 bg-cs-surface text-black rounded-full p-1 shadow-lg hover:bg-cs-raised z-10"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <CardImage
              cardNumber={displayNumber}
              cardName={cardName}
              cardType={cardType}
              size="full"
              className="rounded-xl shadow-2xl max-h-[90vh] w-auto"
            />
          </div>
        </div>
      )}
    </>
  );
}

interface SearchResult {
  id: string;
  title?: string;
  cardName?: string;
  description?: string;
  pilotRank?: number;
  buildPoints?: number;
  views?: number;
  likes?: number;
  totalCards?: number;
  cardType?: string;
  cost?: number;
  attribute?: string;
  [key: string]: any;
}

export default function SearchPage() {
  const router = useRouter();
  const { data: session } = useSession();

  // Search mode
  const [searchMode, setSearchMode] = useState<'decks' | 'cards'>('decks');

  // Filters
  const [filters, setFilters] = useState<Record<string, any>>({
    q: '',
    sortBy: 'name',
    sortOrder: 'asc',
    page: 1,
    limit: 10,
  });

  // Results
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState<any>(null);

  // Advanced search bar (cards mode)
  const [advancedQuery, setAdvancedQuery] = useState('');
  const [showAdvancedHelp, setShowAdvancedHelp] = useState(false);
  const advancedHelpRef = useRef<HTMLDivElement>(null);

  // UI state
  const [showFilters, setShowFilters] = useState(true);

  // Initialize from URL params
  useEffect(() => {
    const { mode, ...queryFilters } = router.query;
    const isCards = mode === 'cards';
    if (isCards) {
      setSearchMode('cards');
    }
    if (Object.keys(queryFilters).length > 0) {
      setFilters((prev) => ({ ...prev, ...queryFilters }));
    } else if (isCards) {
      // Direct navigation to cards mode with no sort params — apply card defaults
      setFilters((prev) => ({ ...prev, sortBy: 'cardNumber', sortOrder: 'asc' }));
    }
  }, []);

  // Debounced search
  const debouncedSearch = useMemo(
    () =>
      debounce(() => {
        performSearch();
      }, 300),
    [filters, searchMode]
  );

  // Perform search
  const performSearch = async () => {
    setLoading(true);
    try {
      const endpoint = searchMode === 'decks' ? '/api/search/decks' : '/api/search/cards';
      const queryString = buildQueryString(filters);
      const response = await fetch(`${endpoint}?${queryString}`);

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setResults(searchMode === 'decks' ? data.decks : data.cards);
      setPagination(data.pagination);

      // Update URL
      router.push(`/search?mode=${searchMode}&${queryString}`, undefined, { shallow: true });
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Search on filter change
  useEffect(() => {
    debouncedSearch();
  }, [filters]);

  // Close advanced help popover on outside click
  useEffect(() => {
    if (!showAdvancedHelp) return;
    const handler = (e: MouseEvent) => {
      if (advancedHelpRef.current && !advancedHelpRef.current.contains(e.target as Node)) {
        setShowAdvancedHelp(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showAdvancedHelp]);

  // Parse Scryfall tokens and push structural filters to filter state
  const handleAdvancedQuery = (raw: string) => {
    setAdvancedQuery(raw);
    const q = parseQuery(raw);
    setFilters((prev) => {
      const next: Record<string, any> = { ...prev, page: 1 };
      next.cardType = q.type ? q.type.replace('_', '') : (prev.cardType || undefined);
      next.attribute = q.attribute || undefined;
      next.rank = q.rank || undefined;
      if (q.costVal !== null) {
        const op = q.costOp || '=';
        if (op === '>=' || op === '>') { next.minCost = q.costVal; delete next.maxCost; }
        else if (op === '<=' || op === '<') { next.maxCost = q.costVal; delete next.minCost; }
        else { next.minCost = q.costVal; next.maxCost = q.costVal; }
      } else if (raw.trim() === '' || !raw.includes('c:')) {
        delete next.minCost;
        delete next.maxCost;
      }
      if (q.nameTerms.length > 0) next.q = q.nameTerms.join(' ');
      return next;
    });
  };

  // Update filter
  const updateFilter = (key: string, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1, // Reset page unless explicitly setting it
    }));
  };

  // Clear specific filter
  const removeFilter = (key: string) => {
    setFilters(clearFilter(filters, key));
  };

  // Clear all filters
  const resetFilters = () => {
    setFilters(clearAllFilters(filters));
  };

  // Switch search mode
  const switchMode = (mode: 'decks' | 'cards') => {
    setSearchMode(mode);
    setFilters({
      q: filters.q,
      sortBy: mode === 'decks' ? 'name' : 'cardNumber',
      sortOrder: 'asc',
      page: 1,
      limit: 10,
    });
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
  };

  const activeFiltersCount = getActiveFiltersCount(filters);

  return (
    <div className="min-h-screen bg-cs-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-cs-fg mb-2">Search</h1>
          <p className="text-cs-ghost">Find decks and cards for your next build</p>
        </div>

        {/* Search Mode Toggle */}
        <div className="bg-cs-surface rounded-lg shadow-md p-4 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => switchMode('decks')}
              className={`flex-1 py-3 px-6 rounded-lg font-medium transition-colors ${
                searchMode === 'decks'
                  ? 'bg-cs-blue text-white'
                  : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
              }`}
            >
              🎴 Search Decks
            </button>
            <button
              onClick={() => switchMode('cards')}
              className={`flex-1 py-3 px-6 rounded-lg font-medium transition-colors ${
                searchMode === 'cards'
                  ? 'bg-cs-blue text-white'
                  : 'bg-cs-surface text-cs-ghost hover:bg-cs-raised'
              }`}
            >
              🃏 Search Cards
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="bg-cs-surface rounded-lg shadow-md p-6 mb-6 space-y-3">
          <div className="relative">
            <input
              type="text"
              value={filters.q || ''}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder={searchMode === 'cards' ? 'Search by card name…' : `Search ${searchMode}...`}
              className="w-full px-4 py-3 pr-12 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-cs-surface text-cs-fg"
            />
            <span className="absolute right-4 top-3 text-cs-dim text-xl">🔍</span>
          </div>

          {/* Advanced search — cards mode only */}
          {searchMode === 'cards' && (
            <div className="relative" ref={advancedHelpRef}>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={advancedQuery}
                  onChange={(e) => handleAdvancedQuery(e.target.value)}
                  placeholder="Advanced… t:weapon a:Beam c:>=100 r:S Rank"
                  className="flex-1 px-4 py-2 border border-cs-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent bg-cs-surface text-cs-fg"
                />
                {advancedQuery && (
                  <button
                    onClick={() => handleAdvancedQuery('')}
                    className="px-3 py-2 rounded-lg border text-sm text-cs-dim bg-cs-surface hover:bg-cs-panel"
                    aria-label="Clear advanced search"
                  >✕</button>
                )}
                <button
                  onClick={() => setShowAdvancedHelp((v) => !v)}
                  className="px-3 py-2 rounded-lg border text-sm font-bold text-cs-ghost bg-cs-surface hover:bg-cs-panel"
                  aria-label="Advanced search syntax help"
                >?</button>
              </div>
              {showAdvancedHelp && (
                <div className="absolute right-0 top-full mt-2 z-50 w-96 bg-cs-surface border rounded-lg shadow-lg p-4 text-sm text-cs-ghost">
                  <p className="font-bold mb-2">Advanced Search Syntax</p>
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="text-left text-cs-dim border-b">
                        <th className="pb-1 pr-3 font-semibold">Syntax</th>
                        <th className="pb-1 pr-3 font-semibold">Meaning</th>
                        <th className="pb-1 font-semibold">Example</th>
                      </tr>
                    </thead>
                    <tbody className="leading-6">
                      {SEARCH_HELP_ROWS.filter(r => r.syntax !== 'word' && r.syntax !== '"phrase"').map((row) => (
                        <tr key={row.syntax}>
                          <td className="pr-3 font-mono">{row.syntax}</td>
                          <td className="pr-3">{row.meaning}</td>
                          <td className="font-mono text-cs-blue">{row.example}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 text-cs-dim">Tokens update the filters above. Use the name bar for text search.</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="cs-stripe bg-cs-surface rounded-lg shadow-md p-6 sticky top-4 border border-cs-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-cs-fg">Filters</h2>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="text-sm text-cs-blue hover:text-cs-blue-bright"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Deck-specific filters */}
              {searchMode === 'decks' && (
                <>
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-cs-ghost mb-2">
                      Pilot Rank
                    </label>
                    <select
                      value={filters.pilotRank || ''}
                      onChange={(e) => updateFilter('pilotRank', e.target.value || null)}
                      className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg"
                    >
                      <option value="">Any</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rank) => (
                        <option key={rank} value={rank}>
                          Rank {rank}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-cs-ghost mb-2">
                      Build Points
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.minBuildPoints || ''}
                        onChange={(e) => updateFilter('minBuildPoints', e.target.value || null)}
                        className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxBuildPoints || ''}
                        onChange={(e) => updateFilter('maxBuildPoints', e.target.value || null)}
                        className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Card-specific filters */}
              {searchMode === 'cards' && (
                <>
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-cs-ghost mb-2">
                      Card Type
                    </label>
                    <select
                      value={filters.cardType || ''}
                      onChange={(e) => updateFilter('cardType', e.target.value || null)}
                      className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg"
                    >
                      <option value="">All Types</option>
                      <option value="attack">Attack</option>
                      <option value="extra">Extra</option>
                      <option value="skill">Skill</option>
                      <option value="sub_system">Sub-System</option>
                      <option value="terrain">Terrain</option>
                      <option value="weapon">Weapon</option>
                    </select>
                  </div>

                  {/* Cost range — shown for all/extra/terrain (no type-specific cost section) */}
                  {(!filters.cardType || filters.cardType === 'extra' || filters.cardType === 'terrain') && (
                    <div className="mb-4">
                      <label className="block text-sm font-semibold text-cs-ghost mb-2">Cost Range</label>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="number" placeholder="Min" value={filters.minCost || ''}
                          onChange={(e) => updateFilter('minCost', e.target.value || null)}
                          className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                        <input type="number" placeholder="Max" value={filters.maxCost || ''}
                          onChange={(e) => updateFilter('maxCost', e.target.value || null)}
                          className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                      </div>
                    </div>
                  )}

                  {/* Weapon filters */}
                  {filters.cardType === 'weapon' && (
                    <div className="mb-4 space-y-3">
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Attribute</label>
                        <select value={filters.weaponAttribute || ''}
                          onChange={(e) => updateFilter('weaponAttribute', e.target.value || null)}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">All Attributes</option>
                          <option value="Beam">Beam</option>
                          <option value="Heat">Heat</option>
                          <option value="Solid">Solid</option>
                          <option value="None">None</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Type</label>
                        <select value={filters.weaponType || ''}
                          onChange={(e) => {
                            const val = e.target.value || null;
                            updateFilter('weaponType', val);
                            if (val !== 'Ranged') {
                              setFilters((prev) => { const n = { ...prev }; delete n.weaponMinRange; delete n.weaponMaxRange; return n; });
                            }
                          }}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">All Types</option>
                          <option value="Ammo">Ammunition</option>
                          <option value="Bit">Bit</option>
                          <option value="Funnel">Funnel</option>
                          <option value="Melee">Melee</option>
                          <option value="Ranged">Ranged</option>
                          <option value="Shield">Shield</option>
                        </select>
                      </div>
                      {filters.weaponType === 'Ranged' && (
                        <div>
                          <label className="block text-sm font-semibold text-cs-ghost mb-1">Range</label>
                          <div className="grid grid-cols-2 gap-2">
                            <input type="number" placeholder="Min" value={filters.weaponMinRange || ''}
                              onChange={(e) => updateFilter('weaponMinRange', e.target.value || null)}
                              className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                            <input type="number" placeholder="Max" value={filters.weaponMaxRange || ''}
                              onChange={(e) => updateFilter('weaponMaxRange', e.target.value || null)}
                              className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                          </div>
                        </div>
                      )}
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" checked={filters.weaponHasLimitedAmmo === 'true' || filters.weaponHasLimitedAmmo === true}
                          onChange={(e) => updateFilter('weaponHasLimitedAmmo', e.target.checked ? 'true' : null)}
                          className="rounded" />
                        Limited Ammunition
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" checked={filters.weaponHasDurability === 'true' || filters.weaponHasDurability === true}
                          onChange={(e) => updateFilter('weaponHasDurability', e.target.checked ? 'true' : null)}
                          className="rounded" />
                        Has Durability
                      </label>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Damage</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input type="number" placeholder="Min" value={filters.weaponMinDamage || ''}
                            onChange={(e) => updateFilter('weaponMinDamage', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                          <input type="number" placeholder="Max" value={filters.weaponMaxDamage || ''}
                            onChange={(e) => updateFilter('weaponMaxDamage', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Dur. Damage</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input type="number" placeholder="Min" value={filters.weaponMinDurDmg || ''}
                            onChange={(e) => updateFilter('weaponMinDurDmg', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                          <input type="number" placeholder="Max" value={filters.weaponMaxDurDmg || ''}
                            onChange={(e) => updateFilter('weaponMaxDurDmg', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">BP Range</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input type="number" placeholder="Min" value={filters.minCost || ''}
                            onChange={(e) => updateFilter('minCost', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                          <input type="number" placeholder="Max" value={filters.maxCost || ''}
                            onChange={(e) => updateFilter('maxCost', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sub-System filters */}
                  {filters.cardType === 'sub_system' && (
                    <div className="mb-4 space-y-3">
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Type</label>
                        <select value={filters.subSystemType || ''}
                          onChange={(e) => {
                            const val = e.target.value || null;
                            updateFilter('subSystemType', val);
                            if (val !== 'Armor Stack') {
                              setFilters((prev) => { const n = { ...prev }; delete n.subSystemArmorStack; return n; });
                            }
                          }}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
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
                      </div>
                      {filters.subSystemType === 'Armor Stack' && (
                        <div>
                          <label className="block text-sm font-semibold text-cs-ghost mb-1">Stack Level</label>
                          <select value={filters.subSystemArmorStack || ''}
                            onChange={(e) => updateFilter('subSystemArmorStack', e.target.value || null)}
                            className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                            <option value="">Any Armor Stack</option>
                            {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>Armor Stack {n}</option>)}
                          </select>
                        </div>
                      )}
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Uptime</label>
                        <select value={filters.subSystemUptime || ''}
                          onChange={(e) => updateFilter('subSystemUptime', e.target.value || null)}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">Any Uptime</option>
                          <option value="1">Uptime 1</option>
                          <option value="2">Uptime 2</option>
                          <option value="3">Uptime 3</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" checked={filters.subSystemHasDurability === 'true' || filters.subSystemHasDurability === true}
                          onChange={(e) => updateFilter('subSystemHasDurability', e.target.checked ? 'true' : null)}
                          className="rounded" />
                        Has Durability
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" checked={filters.subSystemPhase === 'true' || filters.subSystemPhase === true}
                          onChange={(e) => updateFilter('subSystemPhase', e.target.checked ? 'true' : null)}
                          className="rounded" />
                        Phase Effect
                      </label>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">BP Range</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input type="number" placeholder="Min" value={filters.minCost || ''}
                            onChange={(e) => updateFilter('minCost', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                          <input type="number" placeholder="Max" value={filters.maxCost || ''}
                            onChange={(e) => updateFilter('maxCost', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Attack filters */}
                  {filters.cardType === 'attack' && (
                    <div className="mb-4 space-y-3">
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Attack Type</label>
                        <select value={filters.attackType || ''}
                          onChange={(e) => {
                            const val = e.target.value || null;
                            updateFilter('attackType', val);
                            if (!['Special Attack Skill', 'Ace Special Attack'].includes(val || '')) {
                              setFilters((prev) => { const n = { ...prev }; delete n.attackRank; return n; });
                            }
                          }}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">All Attack Types</option>
                          <option value="Ace Special Attack">Ace Special Attack</option>
                          <option value="Special Attack">Special Attack</option>
                          <option value="Special Attack Skill">Special Attack Skill</option>
                          <option value="Standard Attack">Standard Attack</option>
                        </select>
                      </div>
                      {(filters.attackType === 'Special Attack Skill' || filters.attackType === 'Ace Special Attack') && (
                        <div>
                          <label className="block text-sm font-semibold text-cs-ghost mb-1">Rank</label>
                          <select value={filters.attackRank || ''}
                            onChange={(e) => updateFilter('attackRank', e.target.value || null)}
                            className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                            <option value="">All Ranks</option>
                            <option value="S Rank">S Rank</option>
                            <option value="A Rank">A Rank</option>
                            <option value="B Rank">B Rank</option>
                            <option value="C Rank">C Rank</option>
                            <option value="D Rank">D Rank</option>
                          </select>
                        </div>
                      )}
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Weapon Type</label>
                        <select value={filters.attackWeaponType || ''}
                          onChange={(e) => updateFilter('attackWeaponType', e.target.value || null)}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">All Weapon Types</option>
                          <option value="Melee">Melee</option>
                          <option value="Ranged">Ranged</option>
                          <option value="Universal">Universal</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Attribute</label>
                        <select value={filters.attackAttribute || ''}
                          onChange={(e) => updateFilter('attackAttribute', e.target.value || null)}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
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
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Phase</label>
                        <select value={filters.attackPhase || ''}
                          onChange={(e) => updateFilter('attackPhase', e.target.value || null)}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">Any Phase</option>
                          <option value="Action Phase">Action Phase</option>
                          <option value="Any non-Action Phase">Any non-Action Phase</option>
                          <option value="Flip:">Flip</option>
                          <option value="Sync">Sync</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Damage</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input type="number" placeholder="Min" value={filters.attackMinDamage || ''}
                            onChange={(e) => updateFilter('attackMinDamage', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                          <input type="number" placeholder="Max" value={filters.attackMaxDamage || ''}
                            onChange={(e) => updateFilter('attackMaxDamage', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Dur. Damage</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input type="number" placeholder="Min" value={filters.attackMinDurDmg || ''}
                            onChange={(e) => updateFilter('attackMinDurDmg', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                          <input type="number" placeholder="Max" value={filters.attackMaxDurDmg || ''}
                            onChange={(e) => updateFilter('attackMaxDurDmg', e.target.value || null)}
                            className="px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Skill filters */}
                  {filters.cardType === 'skill' && (
                    <div className="mb-4 space-y-3">
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Rank</label>
                        <select value={filters.skillRank || ''}
                          onChange={(e) => updateFilter('skillRank', e.target.value || null)}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">All Ranks</option>
                          <option value="S Rank">S Rank</option>
                          <option value="A Rank">A Rank</option>
                          <option value="B Rank">B Rank</option>
                          <option value="C Rank">C Rank</option>
                          <option value="D Rank">D Rank</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cs-ghost mb-1">Phase</label>
                        <select value={filters.skillPhase || ''}
                          onChange={(e) => updateFilter('skillPhase', e.target.value || null)}
                          className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg">
                          <option value="">Select a Phase</option>
                          <option value="Action Phase">Action Phase</option>
                          <option value="Any Phase">Any Phase</option>
                          <option value="Movement Phase">Movement Phase</option>
                          <option value="Standby Phase">Standby Phase</option>
                          <option value="Your Action Phase">Your Action Phase</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" checked={filters.skillManeuver === 'true' || filters.skillManeuver === true}
                          onChange={(e) => updateFilter('skillManeuver', e.target.checked ? 'true' : null)}
                          className="rounded" />
                        Maneuver
                      </label>
                    </div>
                  )}
                </>
              )}

              {/* Sort Options */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-cs-ghost mb-2">Sort By</label>
                <select
                  value={filters.sortBy || 'recent'}
                  onChange={(e) => updateFilter('sortBy', e.target.value)}
                  className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg"
                >
                  {searchMode === 'decks' ? (
                    <>
                      <option value="recent">Recent</option>
                      <option value="popular">Most Liked</option>
                      <option value="views">Most Viewed</option>
                      <option value="name">Name</option>
                      <option value="buildPoints">Build Points</option>
                    </>
                  ) : (
                    <>
                      <option value="name">Name</option>
                      <option value="cardNumber">Card Number</option>
                      <option value="cost">Cost</option>
                      <option value="popularity">Popularity</option>
                    </>
                  )}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-cs-ghost mb-2">Order</label>
                <select
                  value={filters.sortOrder || 'desc'}
                  onChange={(e) => updateFilter('sortOrder', e.target.value)}
                  className="w-full px-3 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface text-cs-fg"
                >
                  <option value="desc">High → Low / Z → A</option>
                  <option value="asc">Low → High / A → Z</option>
                </select>
              </div>

              {/* Active Filters Display */}
              {activeFiltersCount > 0 && (
                <div className="mt-6 pt-6 border-t border-cs-border">
                  <h3 className="text-sm font-semibold text-cs-ghost mb-2">
                    Active Filters ({activeFiltersCount})
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(filters)
                      .filter(([key, value]) => {
                        const ignore = ['page', 'limit', 'sortBy', 'sortOrder'];
                        return !ignore.includes(key) && value !== null && value !== '' && value !== undefined;
                      })
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between bg-cs-panel px-3 py-2 rounded text-sm"
                        >
                          <span className="text-cs-blue-bright">
                            {formatFilterDisplay(key, value)}
                          </span>
                          <button
                            onClick={() => removeFilter(key)}
                            className="text-cs-blue hover:text-cs-blue-bright"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {/* Results Header */}
            {pagination && (
              <div className="bg-cs-surface rounded-lg shadow p-4 mb-4 border border-cs-border">
                <div className="flex items-center justify-between">
                  <span className="text-cs-ghost">
                    {pagination.totalCount} result{pagination.totalCount !== 1 ? 's' : ''} found
                  </span>
                  <span className="text-sm text-cs-dim">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="bg-cs-surface rounded-lg shadow p-12 text-center border border-cs-border">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-cs-ghost">Searching...</p>
              </div>
            )}

            {/* Results List */}
            {!loading && results.length === 0 && (
              <div className="bg-cs-surface rounded-lg shadow p-12 text-center border border-cs-border">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-cs-fg mb-2">No results found</h3>
                <p className="text-cs-ghost">Try adjusting your filters or search query</p>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="space-y-4">
                {searchMode === 'decks'
                  ? results.map((deck) => (
                      <div
                        key={deck.id}
                        className="bg-cs-surface rounded-lg shadow hover:shadow-md transition-shadow p-6"
                      >
                        <div className="flex items-start gap-4">
                          <div className="shrink-0 w-20 h-20 bg-cs-raised rounded overflow-hidden">
                            {deck.coverImage ? (
                              <img
                                src={deck.coverImage}
                                alt={`${deck.title} cover`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-cs-dim text-2xl">
                                🃏
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <Link href={`/decks/${deck.id}`} className="text-xl font-bold text-cs-blue hover:text-cs-blue-bright">
                                  {deck.title}
                                </Link>
                                {deck.description && (
                                  <p className="text-cs-ghost mt-2 line-clamp-2">
                                    {deck.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-4 mt-3 text-sm text-cs-dim">
                                  <span className="font-medium">Rank {deck.pilotRank}</span>
                                  <span>•</span>
                                  <span>{deck.buildPoints} BP</span>
                                  <span>•</span>
                                  <span>{deck.totalCards} cards</span>
                                  <span>•</span>
                                  <span>{formatRelativeTime(deck.createdAt)}</span>
                                </div>
                                <div className="flex items-center gap-4 mt-2 text-sm">
                                  <span className="text-red-500">❤️ {deck.likes}</span>
                                  <span className="text-blue-500">👁️ {deck.views}</span>
                                  <span className="text-purple-500">💬 {deck.commentCount}</span>
                                </div>
                              </div>
                              {deck.user && (
                                <Link href={`/users/${deck.user.id}`} className="ml-4 text-sm text-cs-ghost hover:text-cs-blue">
                                  by {deck.user.name}
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  : results.map((card) => (
                      <div
                        key={`${card.cardType}-${card.id}`}
                        className="bg-cs-surface rounded-lg shadow hover:shadow-md transition-shadow p-6"
                      >
                        <div className="flex items-start gap-4">
                          {card.cardNumber && (
                            <FlippableCardImage
                              cardNumber={card.cardNumber}
                              cardName={card.cardName}
                              cardType={card.cardType}
                              doubleSided={card.doubleSided}
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="text-lg font-bold text-cs-fg">
                                {card.cardName}
                              </h3>
                              <span className="px-2 py-1 bg-cs-surface text-cs-ghost text-xs rounded">
                                {card.cardType?.replace('_', ' ')}
                              </span>
                              {getSubtypeTags(card.cardType ?? '', card).map(tag => {
                                const style = getSubtypeTagStyle(tag);
                                if (!style) return null;
                                return (
                                  <span key={tag} style={{ background: style.background, color: style.color }} className="text-xs font-bold py-1 px-2 rounded">
                                    {tag}
                                  </span>
                                );
                              })}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-cs-ghost mb-2">
                              <span className="font-medium">{card.cardNumber}</span>
                              {card.cost !== undefined && card.cost !== null && (
                                <>
                                  <span>•</span>
                                  <span>Cost: {card.cost}</span>
                                </>
                              )}
                              {card.attribute && (
                                <>
                                  <span>•</span>
                                  <span>{card.attribute}</span>
                                </>
                              )}
                              {card.totalDecks !== undefined && (
                                <>
                                  <span>•</span>
                                  <span>Used in {card.totalDecks} decks</span>
                                </>
                              )}
                            </div>
                            {(card.effect || card.effectKeyword) && (
                              <p className="text-sm text-cs-ghost line-clamp-2">
                                {card.effect || card.effectKeyword}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                {/* Pagination + per-page */}
                {pagination && (
                  <div className="flex items-center justify-between gap-2 mt-6">
                    {/* Prev / page / Next */}
                    <div className="flex items-center gap-2">
                      {pagination.totalPages > 1 && (
                        <>
                          <button
                            onClick={() => updateFilter('page', pagination.currentPage - 1)}
                            disabled={pagination.currentPage === 1}
                            className="px-4 py-2 bg-cs-surface border border-cs-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cs-panel"
                          >
                            Previous
                          </button>
                          <span className="px-4 py-2 text-cs-ghost">
                            {pagination.currentPage} / {pagination.totalPages}
                          </span>
                          <button
                            onClick={() => updateFilter('page', pagination.currentPage + 1)}
                            disabled={!pagination.hasMore}
                            className="px-4 py-2 bg-cs-surface border border-cs-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cs-panel"
                          >
                            Next
                          </button>
                        </>
                      )}
                    </div>

                    {/* Per-page selector */}
                    <div className="flex items-center gap-2 text-sm text-cs-ghost">
                      <label htmlFor="per-page-select">Per page:</label>
                      <select
                        id="per-page-select"
                        value={filters.limit || 10}
                        onChange={(e) => updateFilter('limit', Number(e.target.value))}
                        className="px-2 py-1 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary bg-cs-surface"
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
