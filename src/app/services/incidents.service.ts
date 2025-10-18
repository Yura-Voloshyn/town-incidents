import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { environment } from '../../environments/environment';
import { Incident, IncidentFilters, isValidIncident } from '../models/incident';
import { filterIncidents } from '../utils/filter';

@Injectable({providedIn: 'root'})
export class IncidentsService {
  private http = inject(HttpClient);
  private readonly url = environment.incidentsApiUrl;

  private load$ = this.http.get<unknown[]>(this.url).pipe(
    map((items) => this.normalizeIncidents(items)),
    shareReplay(1)
  );

  list(filters?: Partial<IncidentFilters>): Observable<Incident[]> {
    return this.load$.pipe(
      map((items) => filterIncidents(items, filters))
    );
  }

  getById(id: number): Observable<Incident | null> {
    return this.load$.pipe(
      map((items) => items.find((i) => i.id === id) ?? null)
    );
  }

  getCategories(): Observable<string[]> {
    return this.load$.pipe(
      map((items) => Array.from(new Set(items.map((i) => i.category))).sort())
    );
  }

  private normalizeIncidents(data: unknown[]): Incident[] {
    if (!Array.isArray(data)) return [];

    return data
      .filter(isValidIncident)
      .map((incident) => ({
        ...incident,
        parsedDate: new Date(incident.createdAt)
      }));
  }
}
