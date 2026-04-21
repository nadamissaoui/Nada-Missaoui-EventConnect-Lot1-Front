import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReservationService } from '../../services/reservation.service';
import { UserService } from '../../services/user.service';
import { EventService } from '../../services/event.service';

@Component({
  selector: 'app-reservation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reservation.html',
  styleUrls: ['./reservation.css']
})
export class ReservationComponent implements OnInit {
  searchTerm = '';
  reservations: any[] = [];
  usersList: any[] = [];
  eventsList: any[] = [];
  isModalOpen = false;
  isEditMode = false;

  selectedReservation: any = { 
    id: null, 
    reservationDate: '', 
    status: 'PENDING', 
    participant: { id: null }, 
    event: { id: null } 
  };

  constructor(
    private reservationService: ReservationService,
    private userService: UserService,
    private eventService: EventService
  ) { }

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.reservationService.getAllReservations().subscribe(data => this.reservations = data);
    this.userService.getAllUsers().subscribe(data => this.usersList = data);
    this.eventService.getAllEvents().subscribe(data => this.eventsList = data);
  }

  get filteredReservations() {
    return this.reservations.filter(res => 
      res.participant?.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      res.event?.title?.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  openModal(mode: 'add' | 'edit', reservation?: any) {
    this.isEditMode = mode === 'edit';
    if (this.isEditMode && reservation) {
      this.selectedReservation = JSON.parse(JSON.stringify(reservation));
    } else {
      this.selectedReservation = { 
        id: null, 
        reservationDate: new Date().toISOString().slice(0, 16),
        status: 'PENDING', 
        participant: { id: null }, 
        event: { id: null } 
      };
    }
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveReservation() {
    // CORRECTION : On construit le DTO pour le backend
    const dto = {
      eventId: this.selectedReservation.event.id,
      participantId: this.selectedReservation.participant.id,
      status: this.selectedReservation.status
    };

    const obs = this.isEditMode 
      ? this.reservationService.updateReservation(this.selectedReservation.id, dto)
      : this.reservationService.addReservation(dto);

    obs.subscribe({
      next: () => {
        alert(this.isEditMode ? "Mise à jour réussie !" : "Réservation créée !");
        this.refreshData();
        this.closeModal();
      },
      error: (err: any) => {
        console.error("Erreur lors de l'enregistrement", err);
        alert("Une erreur est survenue. Vérifiez que l'ID utilisateur et l'ID événement sont corrects.");
      }
    });
  }

  // Cette méthode déclenche l'envoi du mail via le backend
  confirmRes(id: number): void {
    this.reservationService.confirmReservation(id).subscribe({
      next: () => {
        alert("Réservation confirmée ! Un email de notification a été envoyé au participant.");
        this.refreshData();
      },
      error: (err) => alert("Erreur lors de la confirmation.")
    });
  }

deleteRes(id: number): void {
  if (!id) {
    alert("Erreur : ID de réservation invalide.");
    return;
  }

  if (confirm("Voulez-vous vraiment supprimer cette réservation ?")) {
    this.reservationService.deleteReservation(id).subscribe({
      next: () => {
        alert("Réservation supprimée avec succès.");
        this.refreshData(); // Indispensable pour mettre à jour le tableau
      },
      error: (err) => {
        console.error("Erreur suppression détail:", err);
        alert("Erreur lors de la suppression. Vérifiez la console (F12).");
      }
    });
  }
}
}