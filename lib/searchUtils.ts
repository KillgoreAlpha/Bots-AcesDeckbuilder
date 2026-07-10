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
