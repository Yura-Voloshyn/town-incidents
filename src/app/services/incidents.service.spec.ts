import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { IncidentsService } from './incidents.service';
import { Incident } from '../models/incident';
import { provideHttpClient } from '@angular/common/http';

const mock: Incident[] = [
  {
    id: 1,
    title: 'A',
    category: 'Accident',
    severity: 2,
    createdAt: '2025-01-01T00:00:00Z',
    parsedDate: new Date('2025-01-01T00:00:00Z'),
    description: 'd',
    location: { lat: 0, lng: 0 }
  },
  {
    id: 2,
    title: 'B',
    category: 'Crime',
    severity: 5,
    createdAt: '2025-01-02T00:00:00Z',
    parsedDate: new Date('2025-01-02T00:00:00Z'),
    description: 'd',
    location: { lat: 0, lng: 0 }
  },
  {
    id: 3,
    title: 'C',
    category: 'Fire',
    severity: 3,
    createdAt: '2025-01-03T00:00:00Z',
    parsedDate: new Date('2025-01-03T00:00:00Z'),
    description: 'd',
    location: { lat: 0, lng: 0 }
  }
];

describe('IncidentsService', () => {
  let service: IncidentsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(IncidentsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() should return all incidents', () => {
    let result: Incident[] | undefined;
    service.list().subscribe((r) => (result = r));
    http.expectOne('/assets/incidents.json').flush(mock);
    expect(result?.length).toBe(3);
  });

  it('getById() should return single incident by id', () => {
    let result: Incident | null | undefined;
    service.getById(2).subscribe((r) => (result = r));
    http.expectOne('/assets/incidents.json').flush(mock);
    expect(result?.id).toBe(2);
  });

  it('list() should apply filters', () => {
    let result: Incident[] | undefined;
    service.list({
      categories: ['Crime'],
      severity: {min: 4, max: 5},
      search: 'B',
      dateFrom: null,
      dateTo: null
    }).subscribe((r) => (result = r));
    http.expectOne('/assets/incidents.json').flush(mock);
    expect(result?.length).toBe(1);
    expect(result?.[0].id).toBe(2);
  });
});
