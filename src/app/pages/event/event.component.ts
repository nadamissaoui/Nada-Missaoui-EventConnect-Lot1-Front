import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { EventService } from '../../services/event.service';

@Component({
  selector: 'app-event',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './event.html',
  styleUrls: ['./event.css']
})
export class EventComponent implements OnInit {
  allEvents: any[] = []; 
  filteredEvents: any[] = [];
  currentCategory: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService 
  ) {}

  ngOnInit(): void {
    // Écouter les changements de catégorie dans l'URL sans recharger le composant
    this.route.queryParams.subscribe(params => {
      this.currentCategory = params['category'] || null;
      this.fetchEvents();
    });
  }

  fetchEvents(): void {
    this.eventService.getAllEvents().subscribe({
      next: (data: any[]) => {
        this.allEvents = data;
        
        if (this.currentCategory) {
          // Filtrage robuste : compare le nom de la catégorie (objet ou string)
          this.filteredEvents = this.allEvents.filter(e => {
            const catName = e.category?.name || e.category;
            return catName === this.currentCategory;
          });
        } else {
          this.filteredEvents = data;
        }
        
        console.log(`Filtrage sur : ${this.currentCategory || 'Tout'}`, this.filteredEvents);
      },
      error: (err: any) => console.error("Erreur de connexion API:", err)
    });
  }

  // --- AJOUT : Logique dynamique pour les badges ---
  getCategoryClass(category: any): string {
    if (!category) return 'badge-default';
    // On gère si category est un objet ou juste un string
    const name = (category.name || category).toString().toUpperCase();
    
    if (name.includes('MUSIQO')) return 'badge-musiqo';
    if (name.includes('SBHGAF')) return 'badge-sbhgaf';
    if (name.includes('SPORT')) return 'badge-sport';
    
    return 'badge-default';
  }
}