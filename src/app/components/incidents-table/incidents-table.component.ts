import {
  Component,
  ChangeDetectionStrategy,
  EventEmitter,
  Input,
  Output
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Incident } from '../../models/incident';
import { SortDirection } from '../../utils/array-utils';

type SortKey = 'createdAt' | 'severity';

interface SortState {
  readonly key: SortKey;
  readonly dir: SortDirection;
}

@Component({
  selector: 'incidents-table',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './incidents-table.component.html',
  styleUrl: './incidents-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IncidentsTableComponent {
  @Input() incidents: readonly Incident[] = [];
  @Output() readonly sortChange = new EventEmitter<SortState>();
  @Output() readonly pageChange = new EventEmitter<number>();
  @Output() readonly pageSizeChange = new EventEmitter<number>();

  pageIndex = 0;
  pageSize = 10;

  sortKey: SortKey = 'createdAt';
  sortDir: SortDirection = 'desc';

  trackByIncidentId(_index: number, incident: Incident): number {
    return incident.id;
  }

  onSort(key: SortKey): void {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDir = 'asc';
    }
    this.sortChange.emit({ key: this.sortKey, dir: this.sortDir });
  }

  onPrev(): void {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.pageChange.emit(this.pageIndex);
    }
  }

  onNext(): void {
    this.pageIndex++;
    this.pageChange.emit(this.pageIndex);
  }

  onPageSize(e: Event): void {
    const size = Number((e.target as HTMLSelectElement).value);
    this.pageSize = size;
    this.pageSizeChange.emit(size);
  }
}
