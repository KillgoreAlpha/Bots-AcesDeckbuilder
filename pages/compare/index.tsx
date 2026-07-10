import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import {
  formatOverlapPercentage,
  getOverlapColor,
  exportComparisonJSON,
  exportComparisonCSV,
  generateComparisonSummary,
} from '../../lib/compareUtils';

interface ComparisonResult {
  decks: any[];
  commonCards: any[];
  uniqueCards: Record<string, any[]>;
  statistics: any;
}

export default function ComparePage() {
  const router = useRouter();
  
  // State
  const [deckIds, setDeckIds] = useState<string[]>([]);
  const [deckIdInput, setDeckIdInput] = useState('');
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'cards' | 'statistics'>('overview');

  // Initialize from URL
  useEffect(() => {
    if (router.query.decks) {
      const ids = (router.query.decks as string).split(',');
      setDeckIds(ids);
      if (ids.length >= 2) {
        performComparison(ids);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.query.decks]);

  // Add deck
  const addDeck = () => {
    const trimmed = deckIdInput.trim();
    if (!trimmed) return;
    
    if (deckIds.includes(trimmed)) {
      setError('Deck already added');
      return;
    }
    
    if (deckIds.length >= 4) {
      setError('Maximum 4 decks');
      return;
    }
    
    const newDeckIds = [...deckIds, trimmed];
    setDeckIds(newDeckIds);
    setDeckIdInput('');
    setError('');
    
    if (newDeckIds.length >= 2) {
      performComparison(newDeckIds);
    }
  };

  // Remove deck
  const removeDeck = (deckId: string) => {
    const newDeckIds = deckIds.filter((id) => id !== deckId);
    setDeckIds(newDeckIds);
    
    if (newDeckIds.length >= 2) {
      performComparison(newDeckIds);
    } else {
      setComparison(null);
    }
  };

  // Perform comparison
  const performComparison = async (ids: string[]) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deckIds: ids }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Comparison failed');
      }

      const data = await response.json();
      setComparison(data);

      // Update URL
      router.push(`/compare?decks=${ids.join(',')}`, undefined, { shallow: true });
    } catch (err: any) {
      setError(err.message || 'Failed to compare decks');
      setComparison(null);
    } finally {
      setLoading(false);
    }
  };

  // Export handlers
  const handleExportJSON = () => {
    if (!comparison) return;
    const json = exportComparisonJSON(comparison);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deck-comparison.json';
    a.click();
  };

  const handleExportCSV = () => {
    if (!comparison) return;
    const csv = exportComparisonCSV(comparison);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deck-comparison.csv';
    a.click();
  };

  const handleExportMarkdown = () => {
    if (!comparison) return;
    const markdown = generateComparisonSummary(comparison);
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deck-comparison.md';
    a.click();
  };

  return (
    <div className="min-h-screen bg-cs-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-cs-fg mb-2">Deck Comparison</h1>
          <p className="text-cs-ghost">Compare 2-4 decks side-by-side</p>
        </div>

        {/* Deck Selection */}
        <div className="bg-cs-surface rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-bold text-cs-fg mb-4">Select Decks</h2>
          
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={deckIdInput}
              onChange={(e) => setDeckIdInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addDeck()}
              placeholder="Enter deck ID"
              className="flex-1 px-4 py-2 border border-cs-border rounded-lg focus:ring-2 focus:ring-primary"
              disabled={deckIds.length >= 4}
            />
            <button
              onClick={addDeck}
              disabled={deckIds.length >= 4 || !deckIdInput.trim()}
              className="px-6 py-2 bg-cs-blue text-white rounded-lg hover:bg-cs-blue disabled:bg-cs-muted disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-950/40 border border-red-800 text-red-400 rounded-lg">{error}</div>
          )}

          {/* Selected Decks */}
          <div className="flex flex-wrap gap-2">
            {deckIds.map((deckId) => (
              <div
                key={deckId}
                className="flex items-center gap-2 px-4 py-2 bg-cs-panel text-cs-blue-bright rounded-lg"
              >
                <span className="font-mono text-sm">{deckId}</span>
                <button
                  onClick={() => removeDeck(deckId)}
                  className="text-cs-blue hover:text-cs-blue-bright"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {deckIds.length < 2 && (
            <p className="text-sm text-cs-dim mt-4">Add at least 2 decks to compare</p>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-cs-surface rounded-lg shadow p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-cs-ghost">Comparing decks...</p>
          </div>
        )}

        {/* Comparison Results */}
        {!loading && comparison && (
          <>
            {/* Tabs */}
            <div className="bg-cs-surface rounded-lg shadow-md mb-6">
              <div className="border-b border-cs-border">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-6 py-3 font-medium ${
                      activeTab === 'overview'
                        ? 'text-cs-blue border-b-2 border-blue-600'
                        : 'text-cs-ghost hover:text-cs-fg'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('cards')}
                    className={`px-6 py-3 font-medium ${
                      activeTab === 'cards'
                        ? 'text-cs-blue border-b-2 border-blue-600'
                        : 'text-cs-ghost hover:text-cs-fg'
                    }`}
                  >
                    Cards
                  </button>
                  <button
                    onClick={() => setActiveTab('statistics')}
                    className={`px-6 py-3 font-medium ${
                      activeTab === 'statistics'
                        ? 'text-cs-blue border-b-2 border-blue-600'
                        : 'text-cs-ghost hover:text-cs-fg'
                    }`}
                  >
                    Statistics
                  </button>
                </div>
              </div>

              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {comparison.decks.map((deck) => (
                      <div key={deck.id} className="bg-cs-panel rounded-lg p-4">
                        <Link href={`/decks/${deck.id}`} className="text-lg font-bold text-cs-blue hover:text-cs-blue-bright block mb-2">
                          {deck.title}
                        </Link>
                        <div className="space-y-1 text-sm text-cs-ghost">
                          <div>Pilot Rank: {deck.pilotRank}</div>
                          <div>Build Points: {deck.buildPoints}</div>
                          <div>Total Cards: {deck.totalCards}</div>
                          <div className="text-xs mt-2">by {deck.user.name}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-cs-panel rounded-lg p-4">
                      <div className="text-sm text-cs-ghost mb-1">Card Overlap</div>
                      <div className={`text-3xl font-bold ${getOverlapColor(comparison.statistics.overlapPercentage)}`}>
                        {comparison.statistics.overlapPercentage}%
                      </div>
                      <div className="text-sm text-cs-dim mt-1">
                        {formatOverlapPercentage(comparison.statistics.overlapPercentage)}
                      </div>
                    </div>
                    <div className="bg-cs-surface rounded-lg p-4">
                      <div className="text-sm text-cs-ghost mb-1">Common Cards</div>
                      <div className="text-3xl font-bold text-green-400">
                        {comparison.commonCards.length}
                      </div>
                    </div>
                    <div className="bg-cs-surface rounded-lg p-4">
                      <div className="text-sm text-cs-ghost mb-1">Unique Cards</div>
                      <div className="text-3xl font-bold text-primary">
                        {comparison.statistics.totalUniqueCards}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Cards Tab */}
              {activeTab === 'cards' && (
                <div className="p-6">
                  {/* Common Cards */}
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-cs-fg mb-4">
                      Common Cards ({comparison.commonCards.length})
                    </h3>
                    {comparison.commonCards.length === 0 ? (
                      <p className="text-cs-dim">No common cards found</p>
                    ) : (
                      <div className="space-y-2">
                        {comparison.commonCards.map((card, index) => (
                          <div key={index} className="bg-cs-surface rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="font-semibold text-cs-fg">
                                  {card.cardName}
                                </div>
                                <div className="text-sm text-cs-ghost">
                                  {card.cardType.replace('_', ' ')} • {card.cardNumber}
                                </div>
                              </div>
                              <div className="flex gap-2">
                                {comparison.decks.map((deck) => (
                                  <div
                                    key={deck.id}
                                    className="px-3 py-1 bg-cs-surface rounded text-sm"
                                    title={deck.title}
                                  >
                                    {card.quantities[deck.id] || 0}×
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Unique Cards per Deck */}
                  {comparison.decks.map((deck) => {
                    const uniqueCards = comparison.uniqueCards[deck.id] || [];
                    if (uniqueCards.length === 0) return null;

                    return (
                      <div key={deck.id} className="mb-8">
                        <h3 className="text-xl font-bold text-cs-fg mb-4">
                          Unique to {deck.title} ({uniqueCards.length})
                        </h3>
                        <div className="space-y-2">
                          {uniqueCards.map((card, index) => (
                            <div key={index} className="bg-cs-panel rounded-lg p-4">
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="font-semibold text-cs-fg">
                                    {card.cardName}
                                  </div>
                                  <div className="text-sm text-cs-ghost">
                                    {card.cardType.replace('_', ' ')} • {card.cardNumber}
                                  </div>
                                </div>
                                <div className="px-3 py-1 bg-cs-surface rounded text-sm">
                                  {card.quantities[deck.id]}×
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Statistics Tab */}
              {activeTab === 'statistics' && (
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* General Stats */}
                    <div>
                      <h3 className="text-lg font-bold text-cs-fg mb-4">General Statistics</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-cs-ghost">Average Build Points:</span>
                          <span className="font-semibold">{comparison.statistics.avgBuildPoints}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-cs-ghost">Average Cards:</span>
                          <span className="font-semibold">{comparison.statistics.avgCards}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-cs-ghost">Card Overlap:</span>
                          <span className="font-semibold">{comparison.statistics.overlapPercentage}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Type Distribution */}
                    <div>
                      <h3 className="text-lg font-bold text-cs-fg mb-4">Card Type Distribution</h3>
                      <div className="space-y-4">
                        {comparison.decks.map((deck) => (
                          <div key={deck.id}>
                            <div className="font-semibold text-sm mb-2">{deck.title}</div>
                            <div className="space-y-1 text-sm">
                              {Object.entries(comparison.statistics.cardTypeDistribution[deck.id] || {}).map(
                                ([type, count]: [string, any]) => (
                                  <div key={type} className="flex justify-between">
                                    <span className="text-cs-ghost">{type.replace('_', ' ')}:</span>
                                    <span>{count}</span>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Export Buttons */}
            <div className="bg-cs-surface rounded-lg shadow-md p-6">
              <h2 className="text-lg font-bold text-cs-fg mb-4">Export Comparison</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleExportJSON}
                  className="px-4 py-2 bg-cs-muted text-white rounded-lg hover:bg-cs-raised"
                >
                  📄 Export JSON
                </button>
                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  📊 Export CSV
                </button>
                <button
                  onClick={handleExportMarkdown}
                  className="px-4 py-2 bg-cs-blue text-white rounded-lg hover:bg-cs-blue"
                >
                  📝 Export Markdown
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
