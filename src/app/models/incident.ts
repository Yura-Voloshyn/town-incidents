export type IncidentSeverity = 1 | 2 | 3 | 4 | 5;

export interface IncidentLocation {
  readonly lat: number;
  readonly lng: number;
}

export interface Incident {
  readonly id: number;
  readonly title: string;
  readonly category: string;
  readonly severity: IncidentSeverity;
  readonly createdAt: string;
  readonly parsedDate: Date;
  readonly description: string;
  readonly location: IncidentLocation;
}

export interface IncidentFilters {
  readonly categories: string[];
  readonly severity: { readonly min: number; readonly max: number };
  readonly dateFrom: string | null;
  readonly dateTo: string | null;
  readonly search: string;
}

export function isValidIncident(obj: unknown): obj is Incident {
  if (!obj || typeof obj !== 'object') return false;

  const i = obj as Record<string, unknown>;

  if (
    typeof i['id'] !== 'number' ||
    typeof i['title'] !== 'string' ||
    typeof i['category'] !== 'string' ||
    typeof i['severity'] !== 'number' ||
    typeof i['createdAt'] !== 'string' ||
    typeof i['description'] !== 'string'
  ) {
    return false;
  }

  const sev = i['severity'] as number;
  if (sev < 1 || sev > 5) return false;

  const loc = i['location'];
  if (!loc || typeof loc !== 'object') return false;

  const locObj = loc as Record<string, unknown>;
  return typeof locObj['lat'] === 'number' && typeof locObj['lng'] === 'number';
}
