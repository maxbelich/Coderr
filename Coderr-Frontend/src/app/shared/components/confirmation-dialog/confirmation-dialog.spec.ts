import { Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ConfirmationDialog } from './confirmation-dialog';

@Component({
  imports: [ConfirmationDialog],
  template: `
    <app-confirmation-dialog
      title="Angebot löschen?"
      confirmLabel="Angebot löschen"
      (confirmed)="handleConfirm()"
      (cancelled)="handleCancel()"
    >
      <p>Diese Aktion kann nicht rückgängig gemacht werden.</p>
    </app-confirmation-dialog>
  `,
})
class TestHost {
  readonly confirmationDialog = viewChild.required(ConfirmationDialog);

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
});
