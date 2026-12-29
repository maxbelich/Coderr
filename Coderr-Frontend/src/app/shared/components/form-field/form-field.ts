import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-form-field',
  styleUrl: './form-field.scss',
  templateUrl: './form-field.html',
})
export class FormField {
  readonly label = input.required<string>();
  readonly inputId = input.required<string>();
  readonly error = input<string | null>(null);

  readonly errorId = computed(() => `${this.inputId()}-error`);
}
