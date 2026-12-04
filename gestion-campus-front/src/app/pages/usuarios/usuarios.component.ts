import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Rol, Usuario } from '../../models/academic.models';
import { RolService } from '../../services/rol.service';
import { UsuarioService } from '../../services/usuario.service';
import { EstadoTextoPipe } from '../../shared/estado-texto.pipe';

@Component({
  selector: 'app-usuarios',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, EstadoTextoPipe],
  templateUrl: './usuarios.component.html',
  styleUrl: './admin-pages.css'
})
export class UsuariosComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly rolService = inject(RolService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly roles = signal<Rol[]>([]);
  readonly searchTerm = signal('');
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal('');
  readonly notice = signal('');
  readonly editingId = signal<number | null>(null);
  readonly filteredUsuarios = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    return this.usuarios().filter((user) =>
      `${user.nombre} ${user.apellido} ${user.dni} ${user.email} ${user.nombreRol}`
        .toLocaleLowerCase()
        .includes(query)
    );
  });

  readonly form = this.formBuilder.nonNullable.group({
    dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    apellido: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    estado: [true, Validators.required],
    idRol: [0, [Validators.required, Validators.min(1)]]
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      usuarios: this.usuarioService.list(),
      roles: this.rolService.list()
    }).subscribe({
      next: (data) => {
        this.usuarios.set(data.usuarios);
        this.roles.set(data.roles);
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.describeError(error));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false)
    });
  }

  search(value: string): void {
    this.searchTerm.set(value);
  }

  onSearchInput(event: Event): void {
    this.search((event.target as HTMLInputElement).value);
  }

  edit(user: Usuario): void {
    this.editingId.set(user.idUsuario);
    this.notice.set('');
    this.form.reset({
      dni: user.dni,
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      password: '',
      estado: user.estado,
      idRol: user.idRol
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({
      dni: '',
      nombre: '',
      apellido: '',
      email: '',
      password: '',
      estado: true,
      idRol: 0
    });
  }

  save(): void {
    this.notice.set('');
    this.errorMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const id = this.editingId();
    const request = id
      ? this.usuarioService.update(id, this.form.getRawValue())
      : this.usuarioService.create(this.form.getRawValue());

    request.subscribe({
      next: () => {
        this.notice.set(id ? 'Usuario actualizado.' : 'Usuario creado.');
        this.cancelEdit();
        this.load();
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.describeError(error));
        this.saving.set(false);
      },
      complete: () => this.saving.set(false)
    });
  }

  remove(user: Usuario): void {
    if (!confirm(`¿Eliminar al usuario ${user.nombre} ${user.apellido}?`)) {
      return;
    }

    this.errorMessage.set('');
    this.usuarioService.remove(user.idUsuario).subscribe({
      next: () => {
        this.notice.set('Usuario eliminado.');
        this.load();
      },
      error: (error: unknown) => this.errorMessage.set(this.describeError(error))
    });
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = (error.error as { message?: unknown } | null)?.message;
      if (typeof message === 'string') {
        return message;
      }
      if (error.status === 0) {
        return 'No se pudo conectar con el backend.';
      }
      return `No se pudieron cargar o guardar los usuarios (HTTP ${error.status}).`;
    }
    return 'Ocurrió un error inesperado.';
  }
}
