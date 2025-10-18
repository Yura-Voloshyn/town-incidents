import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { IncidentsService } from '../../services/incidents.service';
import { switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-incident-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './incident-detail.component.html',
  styleUrl: './incident-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IncidentDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(IncidentsService);

  readonly incident$ = this.route.paramMap.pipe(
    switchMap((params) => {
      const id = Number(params.get('id'));
      if (!id) return of(null);
      return this.service.getById(id);
    })
  );

  back(): void {
    this.router.navigate(['/']);
  }
}
