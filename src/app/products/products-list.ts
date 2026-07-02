import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Category, Product } from '../models/store.models';
import { StoreApiService } from '../services/store-api-service';

@Component({
  selector: 'app-products-list',
  imports: [FormsModule, RouterLink, CurrencyPipe],
  templateUrl: './products-list.html',
  styleUrl: './products-list.css',
})
export class ProductsList implements OnInit {
  private readonly storeApi = inject(StoreApiService);

  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly totalValue = computed(() =>
    this.products().reduce((total, product) => total + Number(product.price || 0), 0),
  );

  title = '';
  categoryId = 0;
  minPrice: number | null = null;
  maxPrice: number | null = null;

  ngOnInit(): void {
    this.loadCategories();
    this.search();
  }

  search(): void {
    this.loading.set(true);
    this.error.set('');

    this.storeApi
      .getProducts({
        title: this.title,
        categoryId: this.categoryId,
        price_min: this.minPrice ?? undefined,
        price_max: this.maxPrice ?? undefined,
      })
      .subscribe({
        next: (products) => {
          this.products.set(this.applyLocalFilters(products));
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Erro ao carregar produtos da API.');
          this.loading.set(false);
        },
      });
  }

  clearFilters(): void {
    this.title = '';
    this.categoryId = 0;
    this.minPrice = null;
    this.maxPrice = null;
    this.search();
  }

  trackByProductId(index: number, product: Product): number {
    return product.id;
  }

  private loadCategories(): void {
    this.storeApi.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: () => this.categories.set([]),
    });
  }

  private applyLocalFilters(products: Product[]): Product[] {
    const title = this.title.trim().toLowerCase();
    const categoryId = this.categoryId;
    const minPrice = this.minPrice;
    const maxPrice = this.maxPrice;

    return products.filter((product) => {
      const price = Number(product.price);
      const matchesTitle = !title || product.title.toLowerCase().includes(title);
      const matchesCategory = !categoryId || product.category.id === categoryId;
      const matchesMinPrice = minPrice == null || price >= minPrice;
      const matchesMaxPrice = maxPrice == null || price <= maxPrice;

      return matchesTitle && matchesCategory && matchesMinPrice && matchesMaxPrice;
    });
  }
}
