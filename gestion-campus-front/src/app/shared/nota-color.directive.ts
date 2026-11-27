import { Directive, Input, OnChanges } from '@angular/core';

@Directive({
  selector: '[appNotaColor]',
  host: {
    '[style.color]': 'color',
    '[style.font-weight]': "'600'"
  }
})
export class NotaColorDirective implements OnChanges {
  @Input({ required: true }) appNotaColor = 0;

  color = '';

  ngOnChanges(): void {
    this.color = this.appNotaColor < 11 ? '#991b1b' : '#065f46';
  }
}
