import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user.service'; // <--- Vérifie bien ce chemin

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  // L'objet user ne contient QUE ce que l'utilisateur remplit.
  // Le rôle est géré par le serveur pour plus de sécurité.
  user = {
    name: '',
    email: '',
    password: ''
  };

  constructor(
    private router: Router,
    private userService: UserService
  ) {} 

  onRegister() {
    // Vérification locale simple avant l'envoi
    if (!this.user.name || !this.user.email || !this.user.password) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    console.log("Données envoyées au serveur :", this.user);

    this.userService.register(this.user).subscribe({
      next: (response: any) => {
        console.log("Réponse serveur :", response);
        alert("Inscription réussie ! Vous êtes enregistré en tant que Participant.");
        // Une fois inscrit, on redirige vers le login
        this.router.navigate(['/login']); 
      },
      error: (err: any) => {
        console.error("Détail de l'erreur :", err);
        
        // Si l'email existe déjà, le backend renvoie souvent un message d'erreur
        if (err.status === 400 || err.status === 500) {
          alert("Erreur : L'email est peut-être déjà utilisé ou les données sont invalides.");
        } else {
          alert("Une erreur est survenue lors de l'inscription.");
        }
      }
    });
  }

  onClose() {
    this.router.navigate(['/']); 
  }
}