import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/incidents/incidents-page.component')
      .then(m => m.IncidentsPageComponent)
  },
  {
    path: 'incident/:id',
    loadComponent: () => import('./pages/incident-detail/incident-detail.component')
      .then(m => m.IncidentDetailComponent)
  }
];
