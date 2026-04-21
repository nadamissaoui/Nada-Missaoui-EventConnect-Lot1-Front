import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID); // On injecte l'ID de la plateforme

  // 1. On vérifie si on est bien dans le navigateur
  if (isPlatformBrowser(platformId)) {
    const user = localStorage.getItem('currentUser');

    if (user) {
      return true; // Utilisateur trouvé, accès autorisé
    } else {
      alert("Veuillez vous connecter pour accéder à cette page.");
      router.navigate(['/login']);
      return false;
    }
  }

  // 2. Si on est sur le serveur (SSR), on laisse passer ou on gère différemment
  // Généralement, on retourne true pour que le serveur puisse préparer la structure de base
  return true; 
};