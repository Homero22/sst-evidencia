import { Component, ElementRef, signal, viewChild } from '@angular/core';
import * as QRCode from 'qrcode';
import { Icon } from '../../shared/icon';
import { trainingLink } from './training.model';

/** QR del enlace de una capacitación, para imprimir o pegar en el área de trabajo. */
@Component({
  selector: 'app-qr-dialog',
  imports: [Icon],
  template: `
    <dialog class="dialog" #dlg>
      <div class="dialog-header">
        <h2>Código QR</h2>
        <button class="btn btn-icon" (click)="dlg.close()" aria-label="Cerrar"><app-icon name="close" /></button>
      </div>
      <div class="dialog-body qr">
        <strong>{{ title() }}</strong>
        @if (img()) { <img [src]="img()" width="240" height="240" alt="Código QR de la capacitación" /> }
        <span class="mono muted">{{ link() }}</span>
      </div>
      <div class="dialog-footer">
        <button class="btn btn-secondary" (click)="copy()"><app-icon name="copy" [size]="16" /> Copiar enlace</button>
        <a class="btn btn-primary" [href]="img()" [download]="fileName()"><app-icon name="download" [size]="16" /> Descargar PNG</a>
      </div>
    </dialog>
  `,
  styles: `.qr { display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center } .mono { word-break: break-all; font-size: 12px }`,
})
export class QrDialog {
  private dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  title = signal(''); link = signal(''); img = signal(''); fileName = signal('qr.png');

  async open(t: { title: string; accessToken: string }) {
    this.title.set(t.title);
    this.link.set(trainingLink(t.accessToken));
    this.fileName.set(`qr-${t.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`);
    this.img.set(await QRCode.toDataURL(this.link(), { margin: 2, width: 720, color: { dark: '#1c2430', light: '#ffffff' } }));
    this.dlg().nativeElement.showModal();
  }

  copy() { navigator.clipboard?.writeText(this.link()); }
}
