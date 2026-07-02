import { Routes } from '@angular/router';
import { Login } from './login/login';
import { AppLayout } from './layout/app-layout';
import { ProductsList } from './products/products-list';
import { CategoriesList } from './categories/categories-list';
import { ProductForm } from './product-form/product-form';
import { CategoryForm } from './category-form/category-form';
import { ConfirmDelete } from './confirm-delete/confirm-delete';
import { authGuard } from './guards/auth-guard';
import { pendingChangesGuard } from './guards/pending-changes-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: Login },
  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard],
    children: [
      { path: 'produtos', component: ProductsList },
      { path: 'produtos/novo', component: ProductForm, canDeactivate: [pendingChangesGuard] },
      { path: 'produtos/:id/editar', component: ProductForm, canDeactivate: [pendingChangesGuard] },
      { path: 'produtos/:id/excluir', component: ConfirmDelete, data: { entity: 'produto' } },
      { path: 'categorias', component: CategoriesList },
      { path: 'categorias/nova', component: CategoryForm, canDeactivate: [pendingChangesGuard] },
      {
        path: 'categorias/:id/editar',
        component: CategoryForm,
        canDeactivate: [pendingChangesGuard],
      },
      { path: 'categorias/:id/excluir', component: ConfirmDelete, data: { entity: 'categoria' } },
    ],
  },
  { path: '**', redirectTo: 'produtos' },
];
