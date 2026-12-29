import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button appButton>Speichern</button>
    <button appButton type="submit">Anmelden</button>
    <button appButton disabled (click)="handleClick()">Bestellen</button>
    <button appButton variant="secondary">Als Gast ausprobieren</button>
    <button appButton variant="secondary" disabled (click)="handleClick()">
      Abbrechen
    </button>
  `,
})
class TestHost {
  clickCount = 0;

  handleClick(): void {
    this.clickCount++;
  }
}

describe('Button', () => {
  let fixture: ComponentFixture<TestHost>;
  let buttons: NodeListOf<HTMLButtonElement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);

    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    buttons = host.querySelectorAll('button');
  });

  it('should render the projected content', () => {
    expect(buttons[0].textContent?.trim()).toBe('Speichern');
  });

  it('should use button as the default type', () => {
    expect(buttons[0].type).toBe('button');
  });

  it('should support the submit type', () => {
    expect(buttons[1].type).toBe('submit');
  });

  it('should support the disabled state', () => {
    expect(buttons[2].disabled).toBe(true);
  });

  it('should prevent clicks when disabled', () => {
    buttons[2].click();

    expect(fixture.componentInstance.clickCount).toBe(0);
  });

  it('should use primary as the default variant', () => {
    expect(buttons[0].getAttribute('data-variant')).toBe('primary');
  });

  it('should support the secondary variant', () => {
    expect(buttons[3].getAttribute('data-variant')).toBe('secondary');
  });

  it('should render the secondary button content', () => {
    expect(buttons[3].textContent?.trim()).toBe('Als Gast ausprobieren');
  });

  it('should prevent clicks on disabled secondary buttons', () => {
    buttons[4].click();

    expect(fixture.componentInstance.clickCount).toBe(0);
  });
});
