import { computed, signal } from '@angular/core';
import { IconName } from './icon';

export interface Page<T> { items: T[]; total: number; page: number; pageSize: number }

/** Estado de un listado (búsqueda, filtros, orden, página) que se envía como query params a la API. */
export class ListState {
  readonly q = signal('');
  readonly page = signal(1);
  readonly pageSize = signal(20);
  readonly sort = signal<string | undefined>(undefined);
  readonly dir = signal<'asc' | 'desc'>('desc');
  readonly filters = signal<Record<string, string>>({});

  constructor(init: { sort?: string; dir?: 'asc' | 'desc'; pageSize?: number } = {}) {
    if (init.sort) this.sort.set(init.sort);
    if (init.dir) this.dir.set(init.dir);
    if (init.pageSize) this.pageSize.set(init.pageSize);
  }

  /** Parámetros sin paginar (sirve también para exportar). */
  readonly filterParams = computed(() => {
    const p: Record<string, string> = {};
    if (this.q().trim()) p['q'] = this.q().trim();
    for (const [k, v] of Object.entries(this.filters())) if (v) p[k] = v;
    if (this.sort()) { p['sort'] = this.sort()!; p['dir'] = this.dir(); }
    return p;
  });

  readonly params = computed(() => ({ ...this.filterParams(), page: this.page(), pageSize: this.pageSize() }));

  readonly hasFilters = computed(() => !!this.q().trim() || Object.values(this.filters()).some(Boolean));

  search(v: string) { this.q.set(v); this.page.set(1); }
  setFilter(key: string, value: string) { this.filters.update((f) => ({ ...f, [key]: value })); this.page.set(1); }
  clear() { this.q.set(''); this.filters.set({}); this.page.set(1); }

  toggleSort(key: string) {
    if (this.sort() === key) this.dir.set(this.dir() === 'asc' ? 'desc' : 'asc');
    else { this.sort.set(key); this.dir.set('asc'); }
    this.page.set(1);
  }

  sortIcon(key: string): IconName {
    return this.sort() !== key ? 'sort' : this.dir() === 'asc' ? 'sortAsc' : 'sortDesc';
  }
}
