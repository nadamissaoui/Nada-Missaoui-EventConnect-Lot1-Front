import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  // URL de base de ton API Spring Boot
  private apiUrl = 'http://localhost:8085/api/users';

  constructor(private http: HttpClient) { }

  /**
   * --- RÉCUPÉRATION DES DONNÉES ---
   */

  // Récupérer tous les utilisateurs (pour le tableau de bord Admin)
  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/all`);
  }

  // Récupérer un utilisateur spécifique par son ID
  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * --- AUTHENTIFICATION ---
   */

  // INSCRIPTION : Appelle l'endpoint /register (autorisé en public dans SecurityConfig)
  register(user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, user);
  }

  // CONNEXION : Appelle l'endpoint /login
  login(credentials: {email: string, password: string}): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials);
  }

  /**
   * --- GESTION ET MODIFICATION (ADMIN ONLY) ---
   */

  // MISE À JOUR : Permet à l'admin de changer le rôle ou les points via l'email
  updateUserByEmail(email: string, user: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/update-by-email/${email}`, user);
  }

  // SUPPRESSION : Supprime un utilisateur par son ID
  deleteUser(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
  logout() {
  // On supprime l'utilisateur de la mémoire
  localStorage.removeItem('currentUser');
}
}