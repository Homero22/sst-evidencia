import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <div>
      <h1>{{ title() }}</h1>
      @if (subtitle()) { <p class="muted">{{ subtitle() }}</p> }
    </div>
    <div class="actions"><ng-content /></div>
  `,
  styles: `
    :host { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 20px }
    h1 { font-size: 22px } p { margin: 4px 0 0 } .actions { display: flex; gap: 8px; flex-wrap: wrap }
  `,
})
export class PageHeader {
  title = input.required<string>();
  subtitle = input<string>();
}
