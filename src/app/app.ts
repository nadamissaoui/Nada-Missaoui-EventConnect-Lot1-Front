import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('eventconnect-frontend');

  constructor(private router: Router) {}

  // Vérifie si l'utilisateur est connecté
  isLoggedIn(): boolean {
    return typeof window !== 'undefined' && !!localStorage.getItem('currentUser');
  }

  // Récupère l'objet utilisateur complet
  getUserData() {
    if (typeof window !== 'undefined') {
      const data = localStorage.getItem('currentUser');
      return data ? JSON.parse(data) : null;
    }
    return null;
  }

  // Vérifie si c'est un Admin
  isAdmin(): boolean {
    const user = this.getUserData();
    return user ? user.role === 'ADMIN' : false;
  }

  // Retourne la classe CSS selon le badge (BRONZE, SILVER, GOLD)
  getBadgeClass(badge: string): string {
    return 'badge-' + (badge || 'BRONZE').toUpperCase();
  }

  onLogout() {
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }
}