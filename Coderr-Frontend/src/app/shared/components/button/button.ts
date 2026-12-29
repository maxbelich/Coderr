import { Component, input } from '@angular/core';

type ButtonType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'button[appButton]',
  styleUrl: './button.scss',
  templateUrl: './button.html',
  host: {
    '[attr.type]': 'type()',
  },
})
export class Button {
  readonly type = input<ButtonType>('button');
}
