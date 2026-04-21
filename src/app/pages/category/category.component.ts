import { Component, OnInit } from '@angular/core'; // Ajout de OnInit
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CategoryService } from '../../services/category.service'; // Importe ton service

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './category.html',
  styleUrls: ['./category.css']
})
export class CategoryComponent implements OnInit {
  // On initialise avec une liste vide
  categories: any[] = [];

  constructor(private categoryService: CategoryService) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        console.log('Catégories chargées :', data);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des catégories', err);
      }
    });
  }

  // Fonction utilitaire pour attribuer une icône par défaut si ton entité n'en a pas
  getIcon(catName: string): string {
    const name = catName.toLowerCase();
    if (name.includes('tech')) return 'fas fa-laptop-code';
    if (name.includes('design')) return 'fas fa-paint-brush';
    if (name.includes('sport')) return 'fas fa-running';
    if (name.includes('musique')) return 'fas fa-music';
    return 'fas fa-tags'; // Icône par défaut
  }
}