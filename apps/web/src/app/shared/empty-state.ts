import { Component, input } from '@angular/core';
import { Icon, IconName } from './icon';

@Component({
  selector: 'app-empty-state',
  imports: [Icon],
  template: `
    <app-icon [name]="icon()" [size]="28" />
    <p class="title">{{ title() }}</p>
    @if (text()) { <p class="muted">{{ text() }}</p> }
    <ng-content />
  `,
  styles: `
    :host { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 40px 16px; color: var(--muted) }
    .title { color: var(--text); font-weight: 600; margin: 10px 0 4px } p { margin: 0 0 12px }
  `,
})
export class EmptyState {
  icon = input<IconName>('search');
  title = input.required<string>();
  text = input<string>();
}
