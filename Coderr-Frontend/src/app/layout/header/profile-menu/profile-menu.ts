import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LoadingIndicator } from '../../../shared/components/loading-indicator/loading-indicator';
import { CurrentUserService } from '../../../shared/services/current-user.service';
import { getMediaUrl } from '../../../shared/utils/url';

@Component({
  selector: 'app-profile-menu',
  imports: [LoadingIndicator, NgTemplateOutlet, RouterLink],
  templateUrl: './profile-menu.html',
  styleUrl: './profile-menu.scss',
})
export class ProfileMenu {
  readonly mobile = input(false);
  readonly logoutRequested = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly failedImage = signal<string | null>(null);
  protected readonly user = inject(CurrentUserService);
  protected readonly name = computed(() => {
    const profile = this.user.profile();
    if (!profile) return '';

    return [profile.first_name, profile.last_name].join(' ').trim() || profile.username;
  });
  protected readonly image = computed(() => {
    const url = getMediaUrl(this.user.profile()?.file ?? null);
    return url === this.failedImage() ? null : url;
  });

  protected hideImage(url: string): void {
    this.failedImage.set(url);
  }

  close(): void {
    const dialog = this.dialog().nativeElement;
    if (dialog.open) dialog.close();
  }
}
