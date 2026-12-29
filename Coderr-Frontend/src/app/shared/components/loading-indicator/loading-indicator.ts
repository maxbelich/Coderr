import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-indicator',
  styleUrl: './loading-indicator.scss',
  templateUrl: './loading-indicator.html',
})
export class LoadingIndicator {
  readonly label = input('Wird geladen …');
}
