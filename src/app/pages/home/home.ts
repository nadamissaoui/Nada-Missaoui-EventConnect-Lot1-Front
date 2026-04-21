import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { RouterModule } from '@angular/router'; 

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule], 
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  
  // Quelques catégories factices pour l'aperçu sur la Home
  previewCategories = [
    { name: 'Technologie', description: 'Développement, Innovation, IA.', icon: 'fas fa-laptop-code' },
    { name: 'Design', description: 'UX/UI, Créativité, Art numérique.', icon: 'fas fa-paint-brush' },
    { name: 'Business', description: 'Entrepreneuriat, Marketing, Startups.', icon: 'fas fa-briefcase' }
  ];

  // Propriété pour gérer l'effet de survol (hover)
  hover: boolean = false;

  constructor() { }

  ngOnInit(): void { }
}