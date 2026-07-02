import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HasPendingChanges } from '../guards/pending-changes-guard';
import { StoreApiService } from '../services/store-api-service';

@Component({
  selector: 'app-category-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './category-form.html',
  styleUrl: './category-form.css',
})
export class CategoryForm implements OnInit, HasPendingChanges {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storeApi = inject(StoreApiService);

  readonly editMode = signal(false);
  readonly saved = signal(false);
  readonly loading = signal(false);
  readonly message = signal('Preencha os dados para simular a gravação.');

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    image: ['https://picsum.photos/seed/nova-categoria/800/600', [Validators.required]],
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isFinite(id) && id > 0) {
      this.editMode.set(true);
      this.loadCategory(id);
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set('Revise os campos antes de simular o salvamento.');
      return;
    }

    this.saved.set(true);
    this.form.markAsPristine();
    this.message.set('Categoria simulada com sucesso. Nenhuma alteração foi enviada para a API.');
    window.alert('Categoria salva com sucesso. Esta ação foi apenas uma simulação.');
    void this.router.navigate(['/categorias']);
  }

  hasPendingChanges(): boolean {
    return this.form.dirty && !this.saved();
  }

  private loadCategory(id: number): void {
    this.loading.set(true);
    this.storeApi.getCategory(id).subscribe({
      next: (category) => {
        this.form.patchValue({
          name: category.name,
          image: category.image || 'https://picsum.photos/seed/categoria/800/600',
        });
        this.form.markAsPristine();
        this.loading.set(false);
      },
      error: () => {
        this.message.set('Categoria não encontrada. Edite os campos para simular um novo registro.');
        this.loading.set(false);
      },
    });
  }
}
