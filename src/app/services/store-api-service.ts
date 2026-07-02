import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../auth/auth.constants';
import { Category, Product, ProductFilters } from '../models/store.models';

const PRODUCTS_LIMIT = 100;

@Injectable({ providedIn: 'root' })
export class StoreApiService {
  private readonly http = inject(HttpClient);

  getProducts(filters: ProductFilters = {}) {
    let params = new HttpParams().set('offset', 0).set('limit', PRODUCTS_LIMIT);

    if (filters.title?.trim()) {
      params = params.set('title', filters.title.trim());
    }
    if (filters.price_min != null) {
      params = params.set('price_min', filters.price_min);
    }
    if (filters.price_max != null) {
      params = params.set('price_max', filters.price_max);
    }
    if (filters.categoryId) {
      params = params.set('categoryId', filters.categoryId);
    }

    return this.http.get<Product[]>(`${API_BASE_URL}/products`, { params });
  }

  getProduct(id: number) {
    return this.http.get<Product>(`${API_BASE_URL}/products/${id}`);
  }

  getCategories() {
    return this.http.get<Category[]>(`${API_BASE_URL}/categories`);
  }

  getCategory(id: number) {
    return this.http.get<Category>(`${API_BASE_URL}/categories/${id}`);
  }
}
