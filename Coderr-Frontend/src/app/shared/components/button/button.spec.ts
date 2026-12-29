import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button appButton>Speichern</button>
    <button appButton type="submit">Anmelden</button>
    <button appButton disabled (click)="handleClick()">Bestellen</button>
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
});
