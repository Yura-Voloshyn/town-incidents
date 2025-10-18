import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal
} from '@angular/core';
import { IncidentsService } from '../../services/incidents.service';
import { Incident, IncidentFilters } from '../../models/incident';
import {
  BehaviorSubject,
  combineLatest,
  debounceTime,
  map,
  switchMap,
  catchError,
  of,
  finalize
} from 'rxjs';
import { paginateArray, sortBy, SortDirection } from '../../utils/array-utils';
import { IncidentsFiltersComponent } from '../../components/incidents-filters/incidents-filters.component';
import { CommonModule } from '@angular/common';
import { IncidentsMapComponent } from '../../components/incidents-map/incidents-map.component';
import { IncidentsTableComponent } from '../../components/incidents-table/incidents-table.component';

type SortKey = 'createdAt' | 'severity';

interface SortState {
  readonly key: SortKey;
  readonly dir: SortDirection;
}

@Component({
  selector: 'incidents-page',
  standalone: true,
  imports: [
    CommonModule,
    IncidentsFiltersComponent,
    IncidentsMapComponent,
    IncidentsTableComponent
  ],
  templateUrl: './incidents-page.component.html',
  styleUrl: './incidents-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IncidentsPageComponent {
  private service = inject(IncidentsService);

  readonly defaultPageSize = 10;

  private search$ = new BehaviorSubject<string>('');
  private filters$ = new BehaviorSubject<IncidentFilters>({
    categories: [],
    severity: { min: 1, max: 5 },
    dateFrom: null,
    dateTo: null,
    search: ''
  });
  private sort$ = new BehaviorSubject<SortState>({ key: 'createdAt', dir: 'desc' });
  private pageIndex$ = new BehaviorSubject<number>(0);
  private pageSize$ = new BehaviorSubject<number>(this.defaultPageSize);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly allFiltered$ = combineLatest([this.search$, this.filters$]).pipe(
    debounceTime(300),
    switchMap(([search, filters]) => {
      this.loading.set(true);
      this.error.set(null);
      const nextFilters: IncidentFilters = { ...filters, search };
      return this.service.list(nextFilters).pipe(
        finalize(() => this.loading.set(false)),
        catchError((err) => {
          const message =
            err?.status === 404
              ? 'Incidents data not found'
              : `Failed to load incidents: ${err?.message || 'Unknown error'}`;
          this.error.set(message);
          return of([] as Incident[]);
        })
      );
    })
  );

  readonly paged$ = combineLatest([
    this.allFiltered$,
    this.sort$,
    this.pageIndex$,
    this.pageSize$
  ]).pipe(
    map(([items, sort, pageIndex, pageSize]) => {
      const sorted =
        sort.key === 'createdAt'
          ? sortBy(items, (i) => i.parsedDate, sort.dir)
          : sortBy(items, (i) => i.severity, sort.dir);
      return paginateArray(sorted, pageIndex, pageSize);
    })
  );

  readonly categories$ = this.service.getCategories();

  onSearch(term: string): void {
    this.search$.next(term ?? '');
    this.pageIndex$.next(0);
  }

  onFiltersChange(filters: IncidentFilters): void {
    this.filters$.next(filters);
    this.pageIndex$.next(0);
  }

  onSortChange(sort: SortState): void {
    this.sort$.next(sort);
  }

  onPageChange(pageIndex: number): void {
    this.pageIndex$.next(pageIndex);
  }

  onPageSizeChange(size: number): void {
    this.pageSize$.next(size);
    this.pageIndex$.next(0);
  }

  onRetry(): void {
    this.error.set(null);
    this.filters$.next(this.filters$.value);
  }
}
