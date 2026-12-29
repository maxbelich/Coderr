import { computed, Directive, inject, input } from '@angular/core';

import { FormField } from '../../components/form-field/form-field';

@Directive({
  selector: 'input[appInput]',
  host: {
    class: 'app-input',
    '[attr.aria-invalid]': 'ariaInvalid()',
    '[attr.aria-describedby]': 'ariaDescribedBy()',
  },
})
export class Input {
  private readonly formField = inject(FormField, { optional: true });

  readonly invalid = input<string | null>(null, {
    alias: 'aria-invalid',
  });

  readonly describedBy = input<string | null>(null, {
    alias: 'aria-describedby',
  });

  protected readonly ariaInvalid = computed(() => {
    return this.formField?.error() ? 'true' : this.invalid();
  });

  protected readonly ariaDescribedBy = computed(() => {
    const description = this.describedBy();

    if (!this.formField?.error()) {
      return description;
    }

    const errorId = this.formField.errorId();
    const ids = new Set(description?.split(/\s+/).filter(Boolean));

    ids.add(errorId);

    return [...ids].join(' ');
  });
}
