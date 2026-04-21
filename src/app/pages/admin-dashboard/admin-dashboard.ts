import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { UserService } from '../../services/user.service';
import { EventService } from '../../services/event.service';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit {

  view = 'overview';
  searchTerm = '';
  
  usersList: any[] = [];
  eventsList: any[] = [];
  categoriesList: any[] = [];
  reservationsList: any[] = [];
  
  chart: any;
  userChart: any;
  fidelityChart: any; // Nouveau graphique

  isModalOpen = false;
  isEditMode = false;
  isCategoryEditMode = false;

  selectedUser: any = this.initUser();
  selectedEvent: any = this.initEvent();
  newCategory: any = { id: null, name: '' };

  private apiUrl = 'http://localhost:8085/api';

  constructor(
    @Inject(UserService) private userService: UserService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private eventService: EventService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData() {
    this.userService.getAllUsers().subscribe(data => this.usersList = data);
    this.eventService.getAllEvents().subscribe(data => this.eventsList = data);
    this.http.get<any[]>(`${this.apiUrl}/categories`).subscribe(data => this.categoriesList = data);
    
    this.http.get<any[]>(`${this.apiUrl}/reservations`).subscribe(data => {
      this.reservationsList = data.sort((a, b: any) => b.id - a.id);
      
      if (this.view === 'overview') {
        if (isPlatformBrowser(this.platformId)) {
          setTimeout(() => {
            this.createChart();
            this.createUserChart();
            this.createFidelityChart(); // Appel du nouveau graphique
          }, 400);
        }
      }
    });
  }

  // --- NOUVEAU GRAPHIQUE FIDÉLITÉ ---
  createFidelityChart() {
    const canvas = document.getElementById('fidelityChart') as HTMLCanvasElement;
    if (!canvas) return;

    // On prépare les données : Top 10 utilisateurs les plus actifs
    const stats = this.usersList.map(user => {
      const resCount = this.reservationsList.filter(r => r.participant?.id === user.id).length;
      return { name: user.name, points: user.loyaltyPoints || 0, reservations: resCount };
    }).sort((a, b) => b.reservations - a.reservations).slice(0, 10);

    const labels = stats.map(s => s.name);
    const pointsData = stats.map(s => s.points);
    const resData = stats.map(s => s.reservations);

    if (this.fidelityChart) { this.fidelityChart.destroy(); }

    this.fidelityChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Points de Fidélité',
            data: pointsData,
            borderColor: '#ff9f43',
            backgroundColor: 'rgba(255, 159, 67, 0.1)',
            fill: true,
            tension: 0.4,
            yAxisID: 'y'
          },
          {
            label: 'Nombre de Réservations',
            data: resData,
            borderColor: '#4834d4',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            tension: 0.1,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { type: 'linear', display: true, position: 'left', title: { display: true, text: 'Points' } },
          y1: { type: 'linear', display: true, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'Réservations' } }
        }
      }
    });
  }

  // --- ACTIONS RÉSERVATIONS ---
  confirmReservation(id: number) {
    if (confirm("Confirmer cette réservation et envoyer le mail de validation ?")) {
      this.http.put(`${this.apiUrl}/reservations/${id}/confirm`, {}).subscribe({
        next: () => {
          alert("Réservation confirmée ! Mail envoyé au participant.");
          this.refreshData();
        },
        error: (err) => alert("Erreur lors de la confirmation")
      });
    }
  }

  rejectReservation(id: number) {
    if (confirm("Refuser cette réservation ? Un mail d'annulation sera envoyé.")) {
      this.http.put(`${this.apiUrl}/reservations/${id}/reject`, {}).subscribe({
        next: () => {
          alert("Réservation refusée et notifiée.");
          this.refreshData();
        },
        error: (err) => alert("Erreur lors du refus")
      });
    }
  }

  deleteReservation(id: number) {
    if (confirm("Supprimer définitivement l'historique de cette réservation ?")) {
      this.http.delete(`${this.apiUrl}/reservations/${id}`).subscribe(() => this.refreshData());
    }
  }

  // --- GESTION UTILISATEURS ---
  openUserModal(mode: 'add' | 'edit', user?: any) {
    this.isEditMode = mode === 'edit';
    this.selectedUser = this.isEditMode ? { ...user } : this.initUser();
    this.isModalOpen = true;
  }

  saveUser() {
    const obs = this.isEditMode
      ? this.userService.updateUserByEmail(this.selectedUser.email, this.selectedUser)
      : this.userService.register(this.selectedUser);

    obs.subscribe({
      next: () => { this.refreshData(); this.closeModal(); },
      error: (err) => alert(err.error?.message || "Erreur utilisateur")
    });
  }

  deleteUser(id: number) {
    if (confirm("Supprimer cet utilisateur ?")) {
      this.userService.deleteUser(id).subscribe(() => this.refreshData());
    }
  }

  // --- GESTION ÉVÉNEMENTS ---
  openEventModal(mode: 'add' | 'edit', event?: any) {
    this.isEditMode = mode === 'edit';
    if (this.isEditMode && event) {
      this.selectedEvent = JSON.parse(JSON.stringify(event));
      if (this.selectedEvent.startDate) this.selectedEvent.startDate = new Date(this.selectedEvent.startDate).toISOString().slice(0, 16);
      if (this.selectedEvent.endDate) this.selectedEvent.endDate = new Date(this.selectedEvent.endDate).toISOString().slice(0, 16);
      if (!this.selectedEvent.category) this.selectedEvent.category = { id: null };
    } else {
      this.selectedEvent = this.initEvent();
    }
    this.isModalOpen = true;
  }

  saveEvent() {
    const payload = {
      ...this.selectedEvent,
      startDate: new Date(this.selectedEvent.startDate).toISOString().split('.')[0],
      endDate: new Date(this.selectedEvent.endDate).toISOString().split('.')[0]
    };
    const obs = this.isEditMode ? this.eventService.updateEvent(payload.id, payload) : this.eventService.addEvent(payload);
    obs.subscribe({
      next: () => { this.refreshData(); this.closeModal(); },
      error: (err) => alert(err.error?.message || "Erreur serveur")
    });
  }

  deleteEvent(id: number) {
    if (confirm("Supprimer cet événement ?")) {
      this.eventService.deleteEvent(id).subscribe(() => this.refreshData());
    }
  }

  // --- GESTION CATÉGORIES ---
  editCategory(cat: any) {
    this.isCategoryEditMode = true;
    this.newCategory = { ...cat };
  }

  saveCategory() {
    if (!this.newCategory.name) return;
    const obs = this.isCategoryEditMode
      ? this.http.put(`${this.apiUrl}/categories/${this.newCategory.id}`, this.newCategory)
      : this.http.post(`${this.apiUrl}/categories`, this.newCategory);
    
    obs.subscribe(() => { 
      this.refreshData(); 
      this.cancelCategoryEdit(); 
    });
  }

  deleteCategory(id: number) {
    if (confirm("Supprimer cette catégorie ?")) {
      this.http.delete(`${this.apiUrl}/categories/${id}`).subscribe(() => this.refreshData());
    }
  }

  cancelCategoryEdit() { 
    this.isCategoryEditMode = false; 
    this.newCategory = { id: null, name: '' }; 
  }

  // --- HELPERS & STATS ---
  initUser() { return { id: null, name: '', email: '', password: '', role: 'PARTICIPANT', loyaltyPoints: 0 }; }
  initEvent() { return { id: null, title: '', description: '', location: '', startDate: '', endDate: '', maxCapacity: 10, category: { id: null } }; }
  closeModal() { this.isModalOpen = false; this.selectedEvent = this.initEvent(); this.selectedUser = this.initUser(); }
  
  get filteredUsers() { 
    return this.usersList.filter(u => 
      u.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
      u.email?.toLowerCase().includes(this.searchTerm.toLowerCase())
    ); 
  }

  get filteredEvents() { 
    return this.eventsList.filter(e => e.title?.toLowerCase().includes(this.searchTerm.toLowerCase())); 
  }

  get upcomingEventsCount() { 
    const now = new Date(); 
    return this.eventsList.filter(e => new Date(e.startDate) > now).length; 
  }

  get totalLoyaltyPoints() { 
    return this.usersList.reduce((sum, u) => sum + (u.loyaltyPoints || 0), 0); 
  }
  
  get averageOccupancy() {
    const totalCapacity = this.eventsList.reduce((sum, e) => sum + (e.maxCapacity || 0), 0);
    return totalCapacity === 0 ? 0 : Math.round((this.reservationsList.length / totalCapacity) * 100);
  }

  createChart() {
    const canvas = document.getElementById('myChart') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];
    const dataCounts = new Array(12).fill(0);

    this.reservationsList.forEach(res => {
      if (res.reservationDate) {
        const date = new Date(res.reservationDate);
        dataCounts[date.getMonth()]++;
      }
    });

    if (this.chart) { this.chart.destroy(); }
    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [{
          label: 'Réservations par mois',
          data: dataCounts,
          backgroundColor: 'rgba(108, 92, 231, 0.6)',
          borderColor: 'rgba(108, 92, 231, 1)',
          borderWidth: 1
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  createUserChart() {
    const canvas = document.getElementById('userChart') as HTMLCanvasElement;
    if (!canvas) return;
    const userCounts: { [key: string]: number } = {};
    this.reservationsList.forEach(res => {
      const userName = res.participant?.name || 'Inconnu';
      userCounts[userName] = (userCounts[userName] || 0) + 1;
    });
    const labels = Object.keys(userCounts);
    const dataValues = Object.values(userCounts);
    if (this.userChart) { this.userChart.destroy(); }
    this.userChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Nombre de réservations',
          data: dataValues,
          backgroundColor: 'rgba(52, 152, 219, 0.7)',
          borderColor: 'rgba(52, 152, 219, 1)',
          borderWidth: 1
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }
  // --- MÉTHODE RÉCOMPENSE ---
recompenserTopUser() {
  if (confirm("Voulez-vous envoyer un email d'invitation gratuite au participant ayant le plus de points ?")) {
    this.http.post(`${this.apiUrl}/reservations/reward-top`, {}).subscribe({
      next: () => alert("Le champion de fidélité a été récompensé par email !"),
      error: (err) => alert("Erreur lors de l'envoi du cadeau.")
    });
  }
}
// --- LOGIQUE DES BADGES ---
getUserBadge(points: number): { label: string, class: string, icon: string } {
  if (points >= 100) {
    return { label: 'Ambassadeur', class: 'bg-gold', icon: 'fa-crown' };
  } else if (points >= 50) {
    return { label: 'Fidèle', class: 'bg-silver', icon: 'fa-medal' };
  } else if (points > 0) {
    return { label: 'Actif', class: 'bg-bronze', icon: 'fa-star' };
  }
  return { label: 'Nouveau', class: 'bg-light text-dark', icon: 'fa-user' };
}
}