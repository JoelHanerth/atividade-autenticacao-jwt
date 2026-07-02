import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Category } from '../models/store.models';
import { StoreApiService } from '../services/store-api-service';

@Component({
  selector: 'app-categories-list',
  imports: [FormsModule, RouterLink],
  templateUrl: './categories-list.html',
  styleUrl: './categories-list.css',
})
export class CategoriesList implements OnInit {
  private readonly storeApi = inject(StoreApiService);

  readonly categories = signal<Category[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly filteredCategories = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    const minId = this.minId();

    return this.categories().filter((category) => {
      const matchesName = !search || category.name.toLowerCase().includes(search);
      const matchesId = !minId || category.id >= minId;
      return matchesName && matchesId;
    });
  });

  readonly searchTerm = signal('');
  readonly minId = signal<number | null>(null);

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.error.set('');

    this.storeApi.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Erro ao carregar categorias da API.');
        this.loading.set(false);
      },
    });
  }

  updateSearch(value: string): void {
    this.searchTerm.set(value);
  }

  updateMinId(value: string): void {
    const id = Number(value);
    this.minId.set(Number.isFinite(id) && id > 0 ? id : null);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.minId.set(null);
  }
}
