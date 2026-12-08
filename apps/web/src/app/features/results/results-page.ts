import { Component, input } from '@angular/core';
import { PageHeader } from '../../shared/page-header';
import { ResultsTable } from './results-table';

@Component({
  selector: 'app-results-page',
  imports: [PageHeader, ResultsTable],
  template: `
    <app-page-header title="Resultados" subtitle="Cada intento de tus trabajadores, con su evidencia" />
    <app-results-table [workerId]="workerId()" />
  `,
})
export class ResultsPage {
  /** ?workerId=… desde la lista de trabajadores. */
  workerId = input<string>();
}
