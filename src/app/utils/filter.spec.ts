import { filterIncidents } from './filter';
import { Incident } from '../models/incident';

describe('filterIncidents', () => {
  const mockIncidents: Incident[] = [
    {
      id: 1,
      title: 'Traffic Accident on Main Street',
      category: 'Accident',
      severity: 2,
      createdAt: '2025-01-10T10:00:00Z',
      parsedDate: new Date('2025-01-10T10:00:00Z'),
      description: 'Minor collision',
      location: { lat: 50.45, lng: 30.52 }
    },
    {
      id: 2,
      title: 'Fire in Downtown Building',
      category: 'Fire',
      severity: 5,
      createdAt: '2025-01-11T12:00:00Z',
      parsedDate: new Date('2025-01-11T12:00:00Z'),
      description: 'Major fire',
      location: { lat: 50.46, lng: 30.53 }
    },
    {
      id: 3,
      title: 'Robbery at Store',
      category: 'Crime',
      severity: 4,
      createdAt: '2025-01-12T15:00:00Z',
      parsedDate: new Date('2025-01-12T15:00:00Z'),
      description: 'Theft reported',
      location: { lat: 50.44, lng: 30.51 }
    },
    {
      id: 4,
      title: 'Minor water leak',
      category: 'accident',
      severity: 1,
      createdAt: '2025-01-09T08:00:00Z',
      parsedDate: new Date('2025-01-09T08:00:00Z'),
      description: 'Pipe issue',
      location: { lat: 50.45, lng: 30.52 }
    }
  ];

  describe('No filters', () => {
    it('should return all items when filters is undefined', () => {
      const result = filterIncidents(mockIncidents);
      expect(result.length).toBe(4);
    });

    it('should return all items when filters is empty object', () => {
      const result = filterIncidents(mockIncidents, {});
      expect(result.length).toBe(4);
    });
  });

  describe('Search filter', () => {
    it('should filter by search term (case-insensitive)', () => {
      const result = filterIncidents(mockIncidents, { search: 'accident' });
      expect(result.length).toBe(1);
      expect(result.every((i) => i.title.toLowerCase().includes('accident'))).toBe(true);
    });

    it('should trim whitespace from search term', () => {
      const result = filterIncidents(mockIncidents, { search: '  fire  ' });
      expect(result.length).toBe(1);
      expect(result[0].id).toBe(2);
    });

    it('should treat empty/whitespace search as no filter', () => {
      const result1 = filterIncidents(mockIncidents, { search: '' });
      const result2 = filterIncidents(mockIncidents, { search: '   ' });
      const result3 = filterIncidents(mockIncidents, { search: undefined });
      expect(result1.length).toBe(4);
      expect(result2.length).toBe(4);
      expect(result3.length).toBe(4);
    });

    it('should return empty array for non-matching search', () => {
      const result = filterIncidents(mockIncidents, { search: 'nonexistent' });
      expect(result.length).toBe(0);
    });
  });

  describe('Category filter', () => {
    it('should filter by single category (case-insensitive)', () => {
      const result = filterIncidents(mockIncidents, { categories: ['Fire'] });
      expect(result.length).toBe(1);
      expect(result[0].id).toBe(2);
    });

    it('should filter by multiple categories', () => {
      const result = filterIncidents(mockIncidents, { categories: ['Accident', 'Crime'] });
      expect(result.length).toBe(3);
    });

    it('should handle mixed case category matching', () => {
      const result = filterIncidents(mockIncidents, { categories: ['accident'] });
      expect(result.length).toBe(2);
    });

    it('should treat empty category array as no filter', () => {
      const result = filterIncidents(mockIncidents, { categories: [] });
      expect(result.length).toBe(4);
    });

    it('should return empty array for non-matching category', () => {
      const result = filterIncidents(mockIncidents, { categories: ['Flood'] });
      expect(result.length).toBe(0);
    });
  });

  describe('Severity filter', () => {
    it('should filter by severity range (inclusive)', () => {
      const result = filterIncidents(mockIncidents, {
        severity: { min: 2, max: 4 }
      });
      expect(result.length).toBe(2);
    });

    it('should clamp min to 1 if below range', () => {
      const result = filterIncidents(mockIncidents, {
        severity: { min: -5, max: 3 }
      });
      expect(result.length).toBe(2);
    });

    it('should clamp max to 5 if above range', () => {
      const result = filterIncidents(mockIncidents, {
        severity: { min: 3, max: 10 }
      });
      expect(result.length).toBe(2);
    });

    it('should floor float severity bounds', () => {
      const result = filterIncidents(mockIncidents, {
        severity: { min: 2.7, max: 4.3 }
      });
      expect(result.length).toBe(2);
    });

    it('should handle min > max gracefully (inverted range)', () => {
      const result = filterIncidents(mockIncidents, {
        severity: { min: 4, max: 2 }
      });
      expect(result.length).toBe(0);
    });

    it('should include severity 1 and 5 boundaries', () => {
      const result = filterIncidents(mockIncidents, {
        severity: { min: 1, max: 5 }
      });
      expect(result.length).toBe(4);
    });
  });

  describe('Date range filter', () => {
    it('should filter by dateFrom (inclusive)', () => {
      const result = filterIncidents(mockIncidents, {
        dateFrom: '2025-01-10'
      });
      expect(result.length).toBe(3);
    });

    it('should filter by dateTo (inclusive, includes end of day)', () => {
      const result = filterIncidents(mockIncidents, {
        dateTo: '2025-01-11'
      });
      expect(result.length).toBe(3);
    });

    it('should filter by date range (inclusive on both ends)', () => {
      const result = filterIncidents(mockIncidents, {
        dateFrom: '2025-01-10',
        dateTo: '2025-01-11'
      });
      expect(result.length).toBe(2);
    });

    it('should handle timezone edge cases for dateTo', () => {
      const result = filterIncidents(mockIncidents, {
        dateTo: '2025-01-11'
      });
      expect(result.some((i) => i.id === 2)).toBe(true);
    });

    it('should return empty array for date range with no matching incidents', () => {
      const result = filterIncidents(mockIncidents, {
        dateFrom: '2025-02-01',
        dateTo: '2025-02-28'
      });
      expect(result.length).toBe(0);
    });

    it('should handle null dates as no filter', () => {
      const result = filterIncidents(mockIncidents, {
        dateFrom: null,
        dateTo: null
      });
      expect(result.length).toBe(4);
    });
  });

  describe('Combined filters', () => {
    it('should apply all filters together (AND logic)', () => {
      const result = filterIncidents(mockIncidents, {
        search: 'accident',
        categories: ['Accident'],
        severity: { min: 1, max: 3 }
      });
      expect(result.length).toBe(1);
    });

    it('should return empty when one filter eliminates all items', () => {
      const result = filterIncidents(mockIncidents, {
        search: 'fire',
        categories: ['Crime']
      });
      expect(result.length).toBe(0);
    });

    it('should combine search and date range', () => {
      const result = filterIncidents(mockIncidents, {
        search: 'accident',
        dateFrom: '2025-01-10'
      });
      expect(result.length).toBe(1);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty incident array', () => {
      const result = filterIncidents([], { search: 'test' });
      expect(result.length).toBe(0);
    });

    it('should not mutate the input array', () => {
      const original = [...mockIncidents];
      filterIncidents(mockIncidents, { severity: { min: 1, max: 2 } });
      expect(mockIncidents).toEqual(original);
    });

    it('should handle incidents with undefined optional fields gracefully', () => {
      const incidentsWithOptional = [
        {
          id: 99,
          title: 'Test',
          category: 'Test',
          severity: 1 as const,
          createdAt: '2025-01-10T10:00:00Z',
          parsedDate: new Date('2025-01-10T10:00:00Z'),
          description: '',
          location: { lat: 0, lng: 0 }
        }
      ];
      const result = filterIncidents(incidentsWithOptional, { search: 'test' });
      expect(result.length).toBe(1);
    });
  });
});
