import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Input } from './input';

@Component({
  imports: [Input],
  template: `
    <input appInput type="text" placeholder="Dein Benutzername" />
    <input appInput type="email" autocomplete="email" />
    <input appInput type="password" required />
    <input appInput type="text" disabled />
    <input appInput type="text" aria-invalid="true" />
    <input type="text" />
  `,
})
class TestHost {}

describe('Input', () => {
  let fixture: ComponentFixture<TestHost>;
  let inputs: NodeListOf<HTMLInputElement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);

    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    inputs = host.querySelectorAll('input');
  });

  it('should apply the input class', () => {
    expect(inputs[0].classList.contains('app-input')).toBe(true);
  });

  it('should preserve the placeholder', () => {
    expect(inputs[0].placeholder).toBe('Dein Benutzername');
  });

  it('should preserve the email type', () => {
    expect(inputs[1].type).toBe('email');
  });

  it('should preserve the autocomplete attribute', () => {
    expect(inputs[1].autocomplete).toBe('email');
  });

  it('should preserve the password type', () => {
    expect(inputs[2].type).toBe('password');
  });

  it('should preserve the required state', () => {
    expect(inputs[2].required).toBe(true);
  });

  it('should preserve the disabled state', () => {
    expect(inputs[3].disabled).toBe(true);
  });

  it('should preserve the invalid state', () => {
    expect(inputs[4].getAttribute('aria-invalid')).toBe('true');
  });

  it('should leave inputs without the directive unchanged', () => {
    expect(inputs[5].classList.contains('app-input')).toBe(false);
  });
});
