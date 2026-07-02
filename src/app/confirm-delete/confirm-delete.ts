import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StoreApiService } from '../services/store-api-service';

type EntityKind = 'produto' | 'categoria';

@Component({
  selector: 'app-confirm-delete',
  imports: [RouterLink],
  templateUrl: './confirm-delete.html',
  styleUrl: './confirm-delete.css',
})
export class ConfirmDelete implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly storeApi = inject(StoreApiService);

  readonly entity = signal<EntityKind>('produto');
  readonly recordName = signal('Registro selecionado');
  readonly loading = signal(false);
  readonly deleted = signal(false);

  ngOnInit(): void {
    const entity = this.route.snapshot.data['entity'] === 'categoria' ? 'categoria' : 'produto';
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.entity.set(entity);

    if (Number.isFinite(id) && id > 0) {
      this.loadRecord(entity, id);
    }
  }

  simulateDelete(): void {
    this.deleted.set(true);
  }

  listUrl(): string {
    return this.entity() === 'categoria' ? '/categorias' : '/produtos';
  }

  private loadRecord(entity: EntityKind, id: number): void {
    this.loading.set(true);

    if (entity === 'categoria') {
      this.storeApi.getCategory(id).subscribe({
        next: (category) => {
          this.recordName.set(category.name);
          this.loading.set(false);
        },
        error: () => {
          this.recordName.set(`${entity} #${id}`);
          this.loading.set(false);
        },
      });
      return;
    }

    this.storeApi.getProduct(id).subscribe({
      next: (product) => {
        this.recordName.set(product.title);
        this.loading.set(false);
      },
      error: () => {
        this.recordName.set(`${entity} #${id}`);
        this.loading.set(false);
      },
    });
  }
}
