import { Component, computed, input, output } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-paginator',
  imports: [Icon],
  template: `
    <span class="muted">
      @if (total() > 0) { {{ from() }}–{{ to() }} de {{ total() }} } @else { 0 resultados }
    </span>
    <div class="ctrl">
      <select class="select" (change)="sizeChange.emit(+$any($event.target).value)" aria-label="Filas por página">
        @for (s of sizes; track s) { <option [value]="s" [selected]="s === pageSize()">{{ s }} por página</option> }
      </select>
      <button class="btn btn-icon" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)" aria-label="Página anterior"><app-icon name="prev" /></button>
      <span>{{ page() }} / {{ pages() }}</span>
      <button class="btn btn-icon" [disabled]="page() >= pages()" (click)="pageChange.emit(page() + 1)" aria-label="Página siguiente"><app-icon name="next" /></button>
    </div>
  `,
  styles: `
    :host { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px; border-top: 1px solid var(--border); font-size: 13px; flex-wrap: wrap }
    .ctrl { display: flex; align-items: center; gap: 6px } .select { height: 30px }
  `,
})
export class Paginator {
  total = input(0);
  page = input(1);
  pageSize = input(20);
  pageChange = output<number>();
  sizeChange = output<number>();
  readonly sizes = [10, 20, 50, 100];
  pages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  from = computed(() => (this.page() - 1) * this.pageSize() + 1);
  to = computed(() => Math.min(this.total(), this.page() * this.pageSize()));
}
