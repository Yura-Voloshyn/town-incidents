import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IncidentsFiltersComponent } from './incidents-filters.component';

describe('IncidentsFiltersComponent', () => {
  let component: IncidentsFiltersComponent;
  let fixture: ComponentFixture<IncidentsFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentsFiltersComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(IncidentsFiltersComponent);
    component = fixture.componentInstance;
    component.categories = ['Accident', 'Crime'];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit filters on value changes', (done) => {
    component.filtersChange.subscribe((filters) => {
      expect(filters.categories).toContain('Crime');
      expect(filters.severity.min).toBe(1);
      expect(filters.severity.max).toBe(5);
      done();
    });
    component.form.patchValue({ categories: ['Crime'] });
  });

  it('should emit searchChange on input', (done) => {
    component.searchChange.subscribe((s) => {
      expect(s).toBe('abc');
      done();
    });
    component.form.patchValue({ search: 'abc' });
    component.onSearchInput();
  });
});
