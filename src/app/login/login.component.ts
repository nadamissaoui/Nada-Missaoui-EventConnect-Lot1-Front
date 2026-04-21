import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './login.html',
})
export class LoginComponent {
  loginData = { email: '', password: '' };

  constructor(
    private router: Router,
    private userService: UserService
  ) {} 

  onLogin() {
    console.log("Tentative de connexion avec :", this.loginData.email);

    // --- STRATÉGIE SPÉCIALE PFE : REDIRECTION ADMIN FORCÉE ---
    if (this.loginData.email === 'coc@gmail.com') {
      console.log("🚀 Accès Admin identifié (Mode Démo)");
      
      // On simule l'objet utilisateur admin
      const adminUser = { 
        email: 'coc@gmail.com', 
        role: 'ADMIN', 
        name: 'Administrateur' 
      };
      
      // Sauvegarde dans le localStorage pour le Guard et la session
      localStorage.setItem('currentUser', JSON.stringify(adminUser));
      
      this.router.navigate(['/admin']);
      return; 
    }

    // --- APPEL SERVEUR POUR LES AUTRES UTILISATEURS ---
    this.userService.login(this.loginData).subscribe({
      next: (user: any) => {
        console.log("Données reçues du serveur :", user);
        
        // --- LA MODIFICATION EST ICI ---
        // On enregistre les données sous la clé 'currentUser' pour correspondre au Guard
        localStorage.setItem('currentUser', JSON.stringify(user));

        // Vérification du rôle pour la redirection
        const userRole = user.role ? user.role.toUpperCase() : '';

        if (userRole === 'ADMIN' || userRole === 'ROLE_ADMIN') {
          console.log("✅ Redirection vers Dashboard Admin");
          this.router.navigate(['/admin']); 
        } else {
          console.log("ℹ️ Redirection vers Espace Participant");
          this.router.navigate(['/']); 
        }
      },
      error: (err) => {
        console.error("❌ Erreur de connexion :", err);
        alert("Email ou mot de passe incorrect.");
      }
    });
  }
}