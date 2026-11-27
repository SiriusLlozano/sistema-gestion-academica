import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estadoTexto',
  standalone: true
})
export class EstadoTextoPipe implements PipeTransform {
  transform(value: boolean | number | null | undefined): string {
    if (value === true || value === 1) {
      return 'Activo';
    }

    if (value === false || value === 0) {
      return 'Inactivo';
    }

    return '';
  }
}
