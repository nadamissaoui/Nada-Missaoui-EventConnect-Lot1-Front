import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private apiUrl = 'http://localhost:8085/api/reservations';

  constructor(private http: HttpClient) {}

  // Pour l'admin : Voir tout
  getAllReservations(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Pour le participant : Réserver
  addReservation(reservationDto: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/book`, reservationDto);
  }

  // MÉTHODE QUI MANQUAIT : Pour mettre à jour (utilisée par l'admin)
  updateReservation(id: number, reservation: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, reservation);
  }

  // Pour valider/confirmer
  confirmReservation(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/confirm`, {});
  }

  // Pour supprimer
deleteReservation(id: number): Observable<void> {
  // On s'assure que l'URL construite est bien http://localhost:8085/api/reservations/ID
  return this.http.delete<void>(`${this.apiUrl}/${id}`);
}
}