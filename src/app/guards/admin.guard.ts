import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (isPlatformBrowser(platformId)) {
    const userJson = localStorage.getItem('currentUser');
    
    if (userJson) {
      const user = JSON.parse(userJson);
      // On vérifie le rôle stocké lors du login
      if (user.role === 'ADMIN') {
        return true; 
      }
    }
    
    // Si l'utilisateur n'est pas ADMIN, on le redirige et on l'avertit
    alert("Accès refusé ! Cette zone est réservée aux administrateurs.");
    router.navigate(['/']);
    return false;
  }
  
  return true;
};