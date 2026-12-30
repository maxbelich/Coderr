import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ConfirmationDialog } from './confirmation-dialog';

@Component({
  imports: [ConfirmationDialog],
  template: `
    <app-confirmation-dialog
      title="Angebot löschen?"
      confirmLabel="Angebot löschen"
      [loading]="loading()"
      (confirmed)="handleConfirm()"
      (cancelled)="handleCancel()"
    >
      <p>Diese Aktion kann nicht rückgängig gemacht werden.</p>
    </app-confirmation-dialog>
  `,
})
class TestHost {
  readonly confirmationDialog = viewChild.required(ConfirmationDialog);
  readonly loading = signal(false);

  confirmCount = 0;
  cancelCount = 0;

  handleConfirm(): void {
    this.confirmCount++;
  }

  handleCancel(): void {
    this.cancelCount++;
  }
}

describe('ConfirmationDialog', () => {
  let fixture: ComponentFixture<TestHost>;
  let component: ConfirmationDialog;
  let dialog: HTMLDialogElement;
  let confirmButton: HTMLButtonElement;
  let cancelButton: HTMLButtonElement;
  let closeButton: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);

    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;

    component = fixture.componentInstance.confirmationDialog();
    dialog = host.querySelector('dialog')!;
    confirmButton = dialog.querySelector<HTMLButtonElement>('button[appButton]')!;
    cancelButton = dialog.querySelector<HTMLButtonElement>('.cancel-button')!;
    closeButton = dialog.querySelector<HTMLButtonElement>('.close-button')!;

    dialog.showModal = vi.fn(() => {
      dialog.open = true;
    });

    dialog.close = vi.fn(() => {
      dialog.open = false;
    });
  });

  async function setLoading(loading: boolean): Promise<void> {
    fixture.componentInstance.loading.set(loading);
    await fixture.whenStable();
  }

  it('should be closed initially', () => {
    expect(dialog.open).toBe(false);
  });

  it('should render the title', () => {
    expect(dialog.querySelector('h2')?.textContent?.trim()).toBe('Angebot löschen?');
  });

  it('should use the title as the accessible dialog name', () => {
    expect(dialog.getAttribute('aria-label')).toBe('Angebot löschen?');
  });

  it('should render the projected content', () => {
    expect(dialog.querySelector('p')?.textContent?.trim()).toBe(
      'Diese Aktion kann nicht rückgängig gemacht werden.',
    );
  });

  it('should render the confirmation label', () => {
    expect(confirmButton.textContent?.trim()).toBe('Angebot löschen');
  });

  it('should render the default cancellation label', () => {
    expect(cancelButton.textContent?.trim()).toBe('Abbrechen');
  });

  it('should provide an accessible name for the close button', () => {
    expect(closeButton.getAttribute('aria-label')).toBe('Dialog schließen');
  });

  it('should use the cancel button as the only autofocus target', () => {
    const autofocusTargets = dialog.querySelectorAll('[autofocus]');

    expect(autofocusTargets).toHaveLength(1);
    expect(autofocusTargets[0]).toBe(cancelButton);
  });

  it('should open the dialog as a modal', () => {
    component.open();

    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(true);
  });

  it('should ignore repeated attempts to open the dialog', () => {
    component.open();
    component.open();

    expect(dialog.showModal).toHaveBeenCalledOnce();
  });

  it('should close the dialog programmatically', () => {
    component.open();
    component.close();

    expect(dialog.close).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);
  });

  it('should ignore attempts to close an already closed dialog', () => {
    component.close();

    expect(dialog.close).not.toHaveBeenCalled();
  });

  it('should emit confirmed without closing the dialog', () => {
    component.open();

    confirmButton.click();

    expect(fixture.componentInstance.confirmCount).toBe(1);
    expect(fixture.componentInstance.cancelCount).toBe(0);
    expect(dialog.open).toBe(true);
  });

  it('should close the dialog and emit cancelled when cancelling', () => {
    component.open();

    cancelButton.click();

    expect(dialog.open).toBe(false);
    expect(fixture.componentInstance.cancelCount).toBe(1);
    expect(fixture.componentInstance.confirmCount).toBe(0);
  });

  it('should close the dialog and emit cancelled when clicking the close button', () => {
    component.open();

    closeButton.click();

    expect(dialog.open).toBe(false);
    expect(fixture.componentInstance.cancelCount).toBe(1);
    expect(fixture.componentInstance.confirmCount).toBe(0);
  });

  it('should not emit cancelled when closed programmatically', () => {
    component.open();
    component.close();

    expect(fixture.componentInstance.cancelCount).toBe(0);
  });

  it('should prevent the default behavior of the native cancel event', () => {
    component.open();

    const event = new Event('cancel', { cancelable: true });

    dialog.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });

  it('should close the dialog once on a native cancel event', () => {
    component.open();

    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));

    expect(dialog.close).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);
  });

  it('should emit only cancelled once on a native cancel event', () => {
    component.open();

    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));

    expect(fixture.componentInstance.cancelCount).toBe(1);
    expect(fixture.componentInstance.confirmCount).toBe(0);
  });

  it('should initially render enabled actions without a loading indicator', () => {
    expect(dialog.querySelector('app-loading-indicator')).toBeNull();
    expect(confirmButton.disabled).toBe(false);
    expect(cancelButton.disabled).toBe(false);
    expect(closeButton.disabled).toBe(false);
  });

  it('should render the loading indicator while loading', async () => {
    component.open();

    await setLoading(true);

    const indicator = dialog.querySelector('app-loading-indicator');

    expect(indicator).not.toBeNull();
    expect(indicator?.textContent?.trim()).toBe('Wird verarbeitet …');
  });

  it('should mark the actions as busy while loading', async () => {
    const actions = dialog.querySelector('.dialog-actions')!;

    expect(actions.getAttribute('aria-busy')).toBe('false');

    await setLoading(true);

    expect(actions.getAttribute('aria-busy')).toBe('true');

    await setLoading(false);

    expect(actions.getAttribute('aria-busy')).toBe('false');
  });

  it('should disable all action buttons while loading', async () => {
    component.open();

    await setLoading(true);

    expect(confirmButton.disabled).toBe(true);
    expect(cancelButton.disabled).toBe(true);
    expect(closeButton.disabled).toBe(true);
  });

  it('should prevent repeated confirmation while loading', async () => {
    component.open();

    confirmButton.click();

    await setLoading(true);

    confirmButton.click();
    confirmButton.click();

    expect(fixture.componentInstance.confirmCount).toBe(1);
    expect(dialog.open).toBe(true);
  });

  it('should guard against dispatched confirmation events while loading', async () => {
    component.open();

    await setLoading(true);

    confirmButton.dispatchEvent(new MouseEvent('click'));

    expect(fixture.componentInstance.confirmCount).toBe(0);
    expect(dialog.open).toBe(true);
  });

  it('should prevent cancellation through disabled buttons while loading', async () => {
    component.open();

    await setLoading(true);

    cancelButton.click();
    closeButton.click();

    expect(dialog.close).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
    expect(fixture.componentInstance.cancelCount).toBe(0);
  });

  it('should prevent native cancellation while loading', async () => {
    component.open();

    await setLoading(true);

    const event = new Event('cancel', { cancelable: true });

    dialog.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(dialog.close).not.toHaveBeenCalled();
    expect(dialog.open).toBe(true);
    expect(fixture.componentInstance.cancelCount).toBe(0);
  });

  it('should allow programmatic closing while loading', async () => {
    component.open();

    await setLoading(true);

    component.close();

    expect(dialog.close).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);
    expect(fixture.componentInstance.cancelCount).toBe(0);
  });

  it('should restore all actions when loading finishes', async () => {
    component.open();

    await setLoading(true);
    await setLoading(false);

    expect(dialog.querySelector('app-loading-indicator')).toBeNull();
    expect(confirmButton.disabled).toBe(false);
    expect(cancelButton.disabled).toBe(false);
    expect(closeButton.disabled).toBe(false);
  });

  it('should allow confirmation again when loading finishes', async () => {
    component.open();

    await setLoading(true);
    await setLoading(false);

    confirmButton.click();

    expect(fixture.componentInstance.confirmCount).toBe(1);
    expect(dialog.open).toBe(true);
  });

  it('should allow cancellation again when loading finishes', async () => {
    component.open();

    await setLoading(true);
    await setLoading(false);

    cancelButton.click();

    expect(fixture.componentInstance.cancelCount).toBe(1);
    expect(dialog.open).toBe(false);
  });

  it('should focus the loading status when loading starts', async () => {
    component.open();

    await setLoading(true);

    const loadingStatus = dialog.querySelector('.loading-status');

    expect(loadingStatus).not.toBeNull();
    expect(document.activeElement).toBe(loadingStatus);
  });

  it('should focus the cancel button when loading finishes', async () => {
    component.open();

    await setLoading(true);
    await setLoading(false);

    expect(document.activeElement).toBe(cancelButton);
  });

  it('should focus the loading status when opened while loading', async () => {
    await setLoading(true);

    component.open();

    expect(document.activeElement).toBe(dialog.querySelector('.loading-status'));
  });

  it('should not focus the cancel button after closing during loading', async () => {
    component.open();

    await setLoading(true);

    const focusSpy = vi.spyOn(cancelButton, 'focus');

    component.close();

    await setLoading(false);

    expect(focusSpy).not.toHaveBeenCalled();
  });

  it('should block repeated actions until the next render', async () => {
    component.open();
    confirmButton.click();
    confirmButton.click();
    confirmButton.click();
    cancelButton.click();
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));

    expect(fixture.componentInstance.confirmCount).toBe(1);
    expect(fixture.componentInstance.cancelCount).toBe(0);
    expect(dialog.open).toBe(true);

    await fixture.whenStable();
    confirmButton.click();
    expect(fixture.componentInstance.confirmCount).toBe(2);
  });

  it('should clear pending confirmation when closed and reopened', () => {
    component.open();
    confirmButton.click();
    component.close();
    component.open();
    confirmButton.click();
    expect(fixture.componentInstance.confirmCount).toBe(2);
  });

  it('should block Escape immediately and throughout loading', async () => {
    const escape = () =>
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));

    component.open();
    expect(escape()).toBe(true);
    confirmButton.click();
    expect(escape()).toBe(false);

    await setLoading(true);
    expect(dialog.getAttribute('closedby')).toBe('none');
    expect(escape()).toBe(false);
    expect(escape()).toBe(false);

    await setLoading(false);
    expect(dialog.getAttribute('closedby')).toBe('closerequest');
    expect(escape()).toBe(true);
    expect(fixture.componentInstance.cancelCount).toBe(0);
  });
});
