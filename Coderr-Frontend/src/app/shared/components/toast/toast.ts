import { NgTemplateOutlet } from '@angular/common';
import { Component, effect, ElementRef, inject, signal, viewChild } from '@angular/core';

import { ToastService } from '../../services/toast.service';

@Component({
  imports: [NgTemplateOutlet],
  selector: 'app-toast',
  styleUrl: './toast.scss',
  templateUrl: './toast.html',
})
export class Toast {
  private readonly toastService = inject(ToastService);

  private readonly container = viewChild.required<ElementRef<HTMLElement>>('container');
  private readonly offscreen = 'translateY(calc(100% + var(--toast-bottom) + 32px))';
  private exit?: Animation;

  protected readonly duration = 3000;
  protected readonly toast = this.toastService.currentToast;
  protected readonly isHovered = signal(false);
  protected readonly isFocused = signal(false);

  constructor() {
    effect(onCleanup => {
      const toast = this.toast();
      const element = this.container().nativeElement;

      if (!toast) return;

      onCleanup(() => {
        this.exit?.cancel();
        this.exit = undefined;
      });

      if (!this.canAnimate(element)) return;

      const entry = element.animate(
        [{ transform: this.offscreen }, { transform: 'translateY(0)' }],
        { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );

      onCleanup(() => entry.cancel());
    });

    let activeId: number | undefined;
    let remaining = this.duration;

    effect(onCleanup => {
      const toast = this.toast();

      if (!toast) return;

      if (toast.id !== activeId) {
        activeId = toast.id;
        remaining = this.duration;
      }

      if (this.isHovered() || this.isFocused()) return;

      const start = performance.now();
      const timer = setTimeout(() => this.dismiss(toast.id), remaining);

      onCleanup(() => {
        clearTimeout(timer);
        remaining = Math.max(0, remaining - (performance.now() - start));
      });
    });
  }

  protected dismiss(id: number): void {
    if (this.exit || this.toast()?.id !== id) return;

    const element = this.container().nativeElement;

    if (!this.canAnimate(element)) {
      this.finishDismiss(id);
      return;
    }

    this.exit = element.animate(
      [{ transform: getComputedStyle(element).transform }, { transform: this.offscreen }],
      { duration: 200, easing: 'ease-in', fill: 'forwards' },
    );

    this.exit.onfinish = () => this.finishDismiss(id);
  }

  private canAnimate(element: HTMLElement): boolean {
    return (
      typeof element.animate === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }

  private finishDismiss(id: number): void {
    const previousType = this.toast()?.type;
    this.toastService.dismiss(id);

    if (this.toast()?.type !== previousType) {
      this.isHovered.set(false);
      this.isFocused.set(false);
    }
  }
}
