/**
 * Search & Filtering Utilities
 * Helper functions for search functionality
 */

/**
 * Debounce function to limit API calls
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Build URL query string from filter object
 */
export function buildQueryString(filters: Record<string, any>): string {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value)) {
        params.set(key, value.join(','));
      } else {
        params.set(key, String(value));
      }
    }
  });

  return params.toString();
}

/**
 * Parse URL query string into filter object
 */
export function parseQueryString(queryString: string): Record<string, any> {
  const params = new URLSearchParams(queryString);
  const filters: Record<string, any> = {};

  params.forEach((value, key) => {
    // Handle comma-separated values (e.g., tags)
    if (value.includes(',')) {
      filters[key] = value.split(',');
    } else {
      filters[key] = value;
    }
  });

  return filters;
}

/**
 * Search history manager (local storage)
 */
export const searchHistory = {
  KEY: 'bots_aces_search_history',
  MAX_ITEMS: 10,

  get(): string[] {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(this.KEY);
    return stored ? JSON.parse(stored) : [];
  },

  add(query: string): void {
    if (typeof window === 'undefined' || !query.trim()) return;

    const history = this.get();
    const trimmedQuery = query.trim();

    // Remove if already exists
    const filtered = history.filter((item) => item !== trimmedQuery);

    // Add to front
    filtered.unshift(trimmedQuery);

    // Keep only MAX_ITEMS
    const limited = filtered.slice(0, this.MAX_ITEMS);

    localStorage.setItem(this.KEY, JSON.stringify(limited));
  },

  clear(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.KEY);
  },

  remove(query: string): void {
    if (typeof window === 'undefined') return;
    const history = this.get();
    const filtered = history.filter((item) => item !== query);
    localStorage.setItem(this.KEY, JSON.stringify(filtered));
  },
};

/**
 * Filter presets for quick access
 */
export const FILTER_PRESETS = {
  decks: [
    {
      id: 'high-level',
      name: 'High Level (Rank 8-10)',
      filters: {
        pilotRank: null, // Will filter in UI with range 8-10
        minPilotRank: 8,
        maxPilotRank: 10,
      },
    },
    {
      id: 'budget',
      name: 'Budget (≤500 BP)',
      filters: {
        maxBuildPoints: 500,
      },
    },
    {
      id: 'popular',
      name: 'Most Popular',
      filters: {
        sortBy: 'popular',
        sortOrder: 'desc',
      },
    },
    {
      id: 'recent',
      name: 'Recently Created',
      filters: {
        sortBy: 'recent',
        sortOrder: 'desc',
      },
    },
    {
      id: 'mid-level',
      name: 'Mid Level (Rank 5-7)',
      filters: {
        minPilotRank: 5,
        maxPilotRank: 7,
      },
    },
    {
      id: 'starter',
      name: 'Starter (Rank 1-3)',
      filters: {
        minPilotRank: 1,
        maxPilotRank: 3,
      },
    },
  ],
  cards: [
    {
      id: 'weapons',
      name: 'Weapons Only',
      filters: {
        cardType: 'weapon',
      },
    },
    {
      id: 'low-cost',
      name: 'Low Cost (≤50 BP)',
      filters: {
        maxCost: 50,
      },
    },
    {
      id: 'popular-cards',
      name: 'Most Popular Cards',
      filters: {
        sortBy: 'popularity',
        sortOrder: 'desc',
      },
    },
    {
      id: 'skills',
      name: 'Skills Only',
      filters: {
        cardType: 'skill',
      },
    },
    {
      id: 'attacks',
      name: 'Attacks Only',
      filters: {
        cardType: 'attack',
      },
    },
  ],
};

/**
 * Get filter preset by ID
 */
export function getFilterPreset(
  type: 'decks' | 'cards',
  presetId: string
): Record<string, any> | null {
  const presets = FILTER_PRESETS[type] as Array<{ id: string; name: string; filters: Record<string, any> }>;
  const preset = presets.find((p) => p.id === presetId);
  return preset ? preset.filters : null;
}

/**
 * Validate filter values
 */
export function validateFilters(filters: Record<string, any>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Validate numeric ranges
  if (filters.minBuildPoints && filters.maxBuildPoints) {
    const min = parseInt(filters.minBuildPoints, 10);
    const max = parseInt(filters.maxBuildPoints, 10);
    if (min > max) {
      errors.push('Minimum build points cannot exceed maximum');
    }
  }

  if (filters.minCost && filters.maxCost) {
    const min = parseInt(filters.minCost, 10);
    const max = parseInt(filters.maxCost, 10);
    if (min > max) {
      errors.push('Minimum cost cannot exceed maximum');
    }
  }

  // Validate pilot rank
  if (filters.pilotRank) {
    const rank = parseInt(filters.pilotRank, 10);
    if (rank < 1 || rank > 10) {
      errors.push('Pilot rank must be between 1 and 10');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format filter display (for filter chips)
 */
export function formatFilterDisplay(key: string, value: any): string {
  const formatters: Record<string, (v: any) => string> = {
    q: (v) => `Search: "${v}"`,
    pilotRank: (v) => `Rank ${v}`,
    minBuildPoints: (v) => `Min BP: ${v}`,
    maxBuildPoints: (v) => `Max BP: ${v}`,
    minCost: (v) => `Min Cost: ${v}`,
    maxCost: (v) => `Max Cost: ${v}`,
    cardType: (v) => `Type: ${v.replace('_', ' ')}`,
    attribute: (v) => `Attribute: ${v}`,
    rank: (v) => `Rank: ${v}`,
    timing: (v) => `Timing: ${v}`,
    type: (v) => `Type: ${v}`,
    sortBy: (v) => `Sort: ${v}`,
    userId: (v) => `User: ${v}`,
    tags: (v) => Array.isArray(v) ? `${v.length} tag(s)` : `Tag: ${v}`,
  };

  const formatter = formatters[key];
  return formatter ? formatter(value) : `${key}: ${value}`;
}

/**
 * Get active filters count
 */
export function getActiveFiltersCount(filters: Record<string, any>): number {
  const ignoredKeys = ['page', 'limit', 'sortBy', 'sortOrder'];
  
  return Object.entries(filters).filter(([key, value]) => {
    if (ignoredKeys.includes(key)) return false;
    if (value === null || value === undefined || value === '') return false;
    if (Array.isArray(value) && value.length === 0) return false;
    return true;
  }).length;
}

/**
 * Clear specific filter
 */
export function clearFilter(
  filters: Record<string, any>,
  key: string
): Record<string, any> {
  const newFilters = { ...filters };
  delete newFilters[key];
  return newFilters;
}

/**
 * Clear all filters except sort options
 */
export function clearAllFilters(filters: Record<string, any>): Record<string, any> {
  return {
    sortBy: filters.sortBy || 'recent',
    sortOrder: filters.sortOrder || 'desc',
    page: 1,
    limit: filters.limit || 20,
  };
}

/**
 * Merge filters with defaults
 */
export function mergeFilters(
  filters: Record<string, any>,
  defaults: Record<string, any>
): Record<string, any> {
  return {
    ...defaults,
    ...filters,
  };
}
