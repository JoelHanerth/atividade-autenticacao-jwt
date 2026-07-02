import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HasPendingChanges } from '../guards/pending-changes-guard';
import { Category } from '../models/store.models';
import { StoreApiService } from '../services/store-api-service';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements OnInit, HasPendingChanges {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storeApi = inject(StoreApiService);

  readonly categories = signal<Category[]>([]);
  readonly loading = signal(false);
  readonly saved = signal(false);
  readonly editMode = signal(false);
  readonly message = signal('Preencha os dados para simular a gravação.');

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    price: [1, [Validators.required, Validators.min(1)]],
    categoryId: [1, [Validators.required]],
    image: ['https://picsum.photos/seed/novo-produto/800/600', [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit(): void {
    this.loadCategories();

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isFinite(id) && id > 0) {
      this.editMode.set(true);
      this.loadProduct(id);
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set('Revise os campos destacados antes de simular o salvamento.');
      return;
    }

    this.saved.set(true);
    this.form.markAsPristine();
    this.message.set('Registro simulado com sucesso. Nenhuma alteração foi enviada para a API.');
    window.alert('Produto salvo com sucesso. Esta ação foi apenas uma simulação.');
    void this.router.navigate(['/produtos']);
  }

  hasPendingChanges(): boolean {
    return this.form.dirty && !this.saved();
  }

  private loadCategories(): void {
    this.storeApi.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        if (categories.length && this.form.controls.categoryId.value === 1) {
          this.form.controls.categoryId.setValue(categories[0].id);
          this.form.markAsPristine();
        }
      },
      error: () => this.categories.set([]),
    });
  }

  private loadProduct(id: number): void {
    this.loading.set(true);
    this.storeApi.getProduct(id).subscribe({
      next: (product) => {
        this.form.patchValue({
          title: product.title,
          price: product.price,
          categoryId: product.category.id,
          image: product.images[0] || 'https://picsum.photos/seed/produto/800/600',
          description: product.description,
        });
        this.form.markAsPristine();
        this.loading.set(false);
      },
      error: () => {
        this.message.set('Produto não encontrado. Edite os campos para simular um novo registro.');
        this.loading.set(false);
      },
    });
  }
}
