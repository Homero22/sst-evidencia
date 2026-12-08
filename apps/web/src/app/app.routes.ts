import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login').then((m) => m.Login) },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'resumen' },
      { path: 'resumen', title: 'Resumen', loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'capacitaciones', title: 'Capacitaciones', loadComponent: () => import('./features/trainings/trainings-list').then((m) => m.TrainingsList) },
      { path: 'capacitaciones/:id', title: 'Capacitación', loadComponent: () => import('./features/trainings/training-detail').then((m) => m.TrainingDetail) },
      { path: 'resultados', title: 'Resultados', loadComponent: () => import('./features/results/results-page').then((m) => m.ResultsPage) },
      { path: 'trabajadores', title: 'Trabajadores', loadComponent: () => import('./features/workers/workers-list').then((m) => m.WorkersList) },
      { path: 'certificados', title: 'Certificados', loadComponent: () => import('./features/certificates/certificates-list').then((m) => m.CertificatesList) },
    ],
  },
  // Flujo público del trabajador (QR) y verificación de certificados
  { path: 'c/:token', loadComponent: () => import('./worker/worker').then((m) => m.Worker) },
  { path: 'v/:code', loadComponent: () => import('./worker/verify').then((m) => m.Verify) },
  { path: '', pathMatch: 'full', redirectTo: 'app' },
  { path: '**', redirectTo: 'app' },
];
