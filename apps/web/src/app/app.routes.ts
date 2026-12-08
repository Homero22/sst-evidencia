import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./panel/login').then((m) => m.Login) },
  { path: 'panel', canActivate: [authGuard], loadComponent: () => import('./panel/dashboard').then((m) => m.Dashboard) },
  { path: 'c/:token', loadComponent: () => import('./worker/worker').then((m) => m.Worker) },
  { path: 'v/:code', loadComponent: () => import('./worker/verify').then((m) => m.Verify) },
  { path: '', pathMatch: 'full', redirectTo: 'panel' },
  { path: '**', redirectTo: 'panel' },
];
