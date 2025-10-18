import {
  Component,
  ChangeDetectionStrategy,
  EventEmitter,
  Input,
  Output,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IncidentFilters } from '../../models/incident';

const DEFAULT_MIN_SEVERITY = 1;
const DEFAULT_MAX_SEVERITY = 5;

@Component({
  selector: 'incidents-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './incidents-filters.component.html',
  styleUrl: './incidents-filters.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IncidentsFiltersComponent {
  @Input() categories: readonly string[] = [];
  @Output() readonly filtersChange = new EventEmitter<IncidentFilters>();
  @Output() readonly searchChange = new EventEmitter<string>();

  private fb = inject(FormBuilder);
  readonly form: FormGroup;

  constructor() {
    this.form = this.createForm();
    this.form.valueChanges.subscribe((v) => {
      const filters: IncidentFilters = {
        categories: v.categories ?? [],
        severity: {
          min: Number(v.minSeverity ?? DEFAULT_MIN_SEVERITY),
          max: Number(v.maxSeverity ?? DEFAULT_MAX_SEVERITY)
        },
        dateFrom: v.dateFrom || null,
        dateTo: v.dateTo || null,
        search: v.search ?? ''
      };
      this.filtersChange.emit(filters);
    });
  }

  private createForm(): FormGroup {
    return this.fb.nonNullable.group({
      search: '',
      categories: [] as string[],
      minSeverity: DEFAULT_MIN_SEVERITY,
      maxSeverity: DEFAULT_MAX_SEVERITY,
      dateFrom: '',
      dateTo: ''
    });
  }

  onSearchInput(): void {
    const value = this.form.controls['search'].value;
    this.searchChange.emit(value);
  }
}
