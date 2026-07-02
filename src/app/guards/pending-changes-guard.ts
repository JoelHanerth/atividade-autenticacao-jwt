import { CanDeactivateFn } from '@angular/router';

export interface HasPendingChanges {
  hasPendingChanges(): boolean;
}

export const pendingChangesGuard: CanDeactivateFn<HasPendingChanges> = (component) => {
  if (component.hasPendingChanges()) {
    return window.confirm('Você tem alterações não salvas. Deseja sair mesmo assim?');
  }

  return true;
};
