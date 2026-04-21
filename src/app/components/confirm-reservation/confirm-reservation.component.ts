import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../services/event.service';
import { ReservationService } from '../../services/reservation.service';

@Component({
  selector: 'app-confirm-reservation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './confirm-reservation.html',
  styleUrls: ['./confirm-reservation.css']
})
export class ConfirmReservationComponent implements OnInit {
  eventDetails: any;
  bookingData = { 
    eventId: null as number | null, 
    quantity: 1 
  };

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private reservationService: ReservationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const id = params['eventId'];
      if (id) {
        this.bookingData.eventId = Number(id);
        this.eventService.getEventById(this.bookingData.eventId).subscribe({
          next: (data) => {
            this.eventDetails = data;
          },
          error: (err) => console.error('Erreur chargement event', err)
        });
      }
    });
  }

  submitBooking(): void {
    if (!this.bookingData.eventId) {
      alert("Erreur : Aucun événement sélectionné.");
      return;
    }

    // --- CORRECTION POUR LE DTO JAVA ---
    // On récupère l'ID de l'utilisateur stocké (ou 1 par défaut pour le test)
    const userId = localStorage.getItem('userId') || "1"; 

    const finalData = {
      eventId: this.bookingData.eventId,
      participantId: Number(userId)
    };

    console.log("Envoi de la réservation :", finalData);

    this.reservationService.addReservation(finalData).subscribe({
      next: () => {
        alert("C'est bon ! Votre demande de réservation a été envoyée avec succès.");
        this.router.navigate(['/Event']); 
      },
      error: (err) => {
        console.error('Erreur réservation', err);
        alert("Erreur : Vérifiez que l'utilisateur avec l'ID " + userId + " existe dans votre base de données.");
      }
    });
  }
}