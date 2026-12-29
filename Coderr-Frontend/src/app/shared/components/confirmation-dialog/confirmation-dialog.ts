import { Component, ElementRef, input, output, viewChild } from '@angular/core';

import { Button } from '../button/button';

@Component({
  imports: [Button],
  selector: 'app-confirmation-dialog',
  styleUrl: './confirmation-dialog.scss',
  templateUrl: './confirmation-dialog.html',
})
export class ConfirmationDialog {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly title = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly cancelLabel = input<string>('Abbrechen');

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  open(): void {
    const dialog = this.dialog().nativeElement;

    if (dialog.open) return;

    dialog.showModal();
  }

  close(): void {
    const dialog = this.dialog().nativeElement;

    if (!dialog.open) return;

    dialog.close();
  }

  protected confirm(): void {
    this.confirmed.emit();
  }

  protected cancel(): void {
    this.close();
    this.cancelled.emit();
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.cancel();
  }
}
