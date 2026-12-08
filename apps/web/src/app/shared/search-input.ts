import { Component, input, output } from '@angular/core';
import { Icon } from './icon';

/** Caja de búsqueda con espera de 300 ms antes de emitir. */
@Component({
  selector: 'app-search-input',
  imports: [Icon],
  template: `
    <label class="search">
      <app-icon name="search" [size]="16" />
      <input class="input" type="search" [placeholder]="placeholder()" [value]="value()" (input)="onInput($any($event.target).value)" />
    </label>
  `,
  styles: `
    .search { position: relative; display: inline-flex; align-items: center; min-width: 240px; flex: 1 1 240px; max-width: 360px; }
    app-icon { position: absolute; left: 10px; color: var(--muted); pointer-events: none; }
    .input { width: 100%; padding-left: 32px; }
  `,
})
export class SearchInput {
  placeholder = input('Buscar…');
  value = input('');
  changed = output<string>();
  private t?: ReturnType<typeof setTimeout>;

  onInput(v: string) {
    clearTimeout(this.t);
    this.t = setTimeout(() => this.changed.emit(v), 300);
  }
}
