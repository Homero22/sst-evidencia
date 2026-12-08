import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_URL } from '../../core/api';
import { Icon } from '../../shared/icon';
import { TEMPLATES } from '../../shared/status';
import { ToastService } from '../../shared/toast.service';

/** Crear o editar una capacitación (diálogo). */
@Component({
  selector: 'app-training-form-dialog',
  imports: [FormsModule, Icon],
  template: `
    <dialog class="dialog" #dlg (close)="busy.set(false)">
      <form (ngSubmit)="save()">
        <div class="dialog-header">
          <h2>{{ editId() ? 'Editar capacitación' : 'Nueva capacitación' }}</h2>
          <button type="button" class="btn btn-icon" (click)="dlg.close()" aria-label="Cerrar"><app-icon name="close" /></button>
        </div>
        <div class="dialog-body">
          <label class="field"><span>Nombre</span>
            <input class="input" name="title" [(ngModel)]="title" required minlength="3" placeholder="Ej. Inducción taller — abril" />
          </label>
          @if (!editId()) {
            <label class="field"><span>Tipo de juego</span>
              <select class="select" name="template" [(ngModel)]="template">
                @for (t of templates; track t.value) { <option [value]="t.value">{{ t.label }}</option> }
              </select>
            </label>
          }
          <label class="field"><span>Nota mínima para aprobar (%)</span>
            <input class="input" name="pass" type="number" min="1" max="100" [(ngModel)]="pass" required />
            <span class="hint">El certificado se emite solo si el trabajador alcanza esta nota.</span>
          </label>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn btn-secondary" (click)="dlg.close()">Cancelar</button>
          <button class="btn btn-primary" [disabled]="busy() || title.trim().length < 3">{{ editId() ? 'Guardar' : 'Crear' }}</button>
        </div>
      </form>
    </dialog>
  `,
})
export class TrainingFormDialog {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  saved = output<{ id: string }>();
  readonly templates = TEMPLATES;
  editId = signal<string | null>(null);
  busy = signal(false);
  title = ''; template = TEMPLATES[0].value; pass = 70;

  openCreate() { this.editId.set(null); this.title = ''; this.template = TEMPLATES[0].value; this.pass = 70; this.dlg().nativeElement.showModal(); }

  openEdit(t: { id: string; title: string; passThresholdPct: number }) {
    this.editId.set(t.id); this.title = t.title; this.pass = t.passThresholdPct; this.dlg().nativeElement.showModal();
  }

  save() {
    this.busy.set(true);
    const id = this.editId();
    const body = { title: this.title.trim(), passThresholdPct: Number(this.pass) };
    const req = id
      ? this.http.patch<{ id: string }>(`${API_URL}/trainings/${id}`, body)
      : this.http.post<{ id: string }>(`${API_URL}/trainings`, { ...body, template: this.template });
    req.subscribe({
      next: (r) => { this.toast.info(id ? 'Capacitación actualizada' : 'Capacitación creada'); this.dlg().nativeElement.close(); this.saved.emit(r); },
      error: (e) => { this.toast.fromHttp(e, 'No se pudo guardar'); this.busy.set(false); },
    });
  }
}
