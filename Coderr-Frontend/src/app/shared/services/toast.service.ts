import { computed, Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error';

export interface ToastMessage {
  readonly id: number;
  readonly type: ToastType;
  readonly message: string;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly queue = signal<readonly ToastMessage[]>([]);
  private nextId = 0;

  readonly currentToast = computed(() => this.queue()[0] ?? null);

  success(message: string): void {
    this.addToast('success', message);
  }

  error(message: string): void {
    this.addToast('error', message);
  }

  clear(): void {
    this.queue.set([]);
  }

  dismiss(id: number): void {
    this.queue.update(toasts => toasts.filter(toast => toast.id !== id));
  }

  private addToast(type: ToastType, message: string): void {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return;
    }

    const toast: ToastMessage = {
      id: this.nextId++,
      type,
      message: trimmedMessage,
    };

    this.queue.update(toasts => [...toasts, toast]);
  }
}
