import { Component, input } from '@angular/core';

type ButtonType = 'button' | 'submit' | 'reset';
type ButtonVariant = 'primary' | 'secondary';

@Component({
  selector: 'button[appButton]',
  styleUrl: './button.scss',
  templateUrl: './button.html',
  host: {
    '[attr.type]': 'type()',
    '[attr.data-variant]': 'variant()',
  },
})
export class Button {
  readonly type = input<ButtonType>('button');
  readonly variant = input<ButtonVariant>('primary');
}
