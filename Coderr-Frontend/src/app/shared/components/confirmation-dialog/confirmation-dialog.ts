import {
  afterNextRender,
  afterRenderEffect,
  AfterRenderRef,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  viewChild,
} from '@angular/core';

import { Button } from '../button/button';
import { LoadingIndicator } from '../loading-indicator/loading-indicator';

@Component({
  imports: [Button, LoadingIndicator],
  selector: 'app-confirmation-dialog',
  styleUrl: './confirmation-dialog.scss',
  templateUrl: './confirmation-dialog.html',
})
export class ConfirmationDialog {
  private readonly injector = inject(Injector);
  private pendingConfirmation?: AfterRenderRef;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly cancelButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('cancelButton');
  private readonly loadingStatus = viewChild<ElementRef<HTMLDivElement>>('loadingStatus');

  readonly title = input.required<string>();
  readonly confirmLabel = input.required<string>();
  readonly cancelLabel = input<string>('Abbrechen');
  readonly loading = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  constructor() {
    afterRenderEffect(() => {
      const loading = this.loading();
      const dialog = this.dialog().nativeElement;

      if (!dialog.open) return;

      if (loading) {
        this.loadingStatus()?.nativeElement.focus();
        return;
      }

      this.cancelButton().nativeElement.focus();
    });
  }

  open(): void {
    const dialog = this.dialog().nativeElement;

    if (dialog.open) return;

    dialog.showModal();

    if (this.loading()) {
      this.loadingStatus()?.nativeElement.focus();
    }
  }

  close(): void {
    const dialog = this.dialog().nativeElement;

    if (!dialog.open) return;

    this.pendingConfirmation?.destroy();
    this.pendingConfirmation = undefined;
    dialog.close();
  }

  protected confirm(): void {
    if (this.isBlocked()) return;

    this.pendingConfirmation = afterNextRender(
      () => {
        this.pendingConfirmation = undefined;
      },
      { injector: this.injector },
    );
    this.confirmed.emit();
  }

  protected cancel(): void {
    if (this.isBlocked()) return;

    this.close();
    this.cancelled.emit();
  }

  private isBlocked(): boolean {
    return !!this.pendingConfirmation || this.loading();
  }

  protected onEscape(event: Event): void {
    if (this.isBlocked()) event.preventDefault();
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.cancel();
  }
}
