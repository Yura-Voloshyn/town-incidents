import { Incident, IncidentFilters } from '../models/incident';

export function filterIncidents(
  items: Incident[],
  filters?: Partial<IncidentFilters>
): Incident[] {
  if (!filters) return items;

  let result = items;

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter((i) => i.title.toLowerCase().includes(q));
  }

  if (filters.categories && filters.categories.length) {
    const set = new Set(filters.categories.map((c) => c.toLowerCase()));
    result = result.filter((i) => set.has(i.category.toLowerCase()));
  }

  if (filters.severity) {
    const min = Math.max(1, Math.floor(filters.severity.min));
    const max = Math.min(5, Math.floor(filters.severity.max));
    result = result.filter((i) => i.severity >= min && i.severity <= max);
  }

  if (filters.dateFrom) {
    const from = new Date(filters.dateFrom);
    result = result.filter((i) => i.parsedDate >= from);
  }

  if (filters.dateTo) {
    const to = new Date(filters.dateTo);
    to.setHours(23, 59, 59, 999);
    result = result.filter((i) => i.parsedDate <= to);
  }

  return result;
}
