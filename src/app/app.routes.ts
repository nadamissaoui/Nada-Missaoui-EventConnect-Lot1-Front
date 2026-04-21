import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home'; 
import { LoginComponent } from './login/login.component'; 
import { RegisterComponent } from './register/register.component'; 
import { CategoryComponent } from './pages/category/category.component'; 
import { EventComponent } from './pages/event/event.component';
import { ReservationComponent } from './components/reservation/reservation'; 
import { ConfirmReservationComponent } from './components/confirm-reservation/confirm-reservation.component'; 
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard';
import { ContactComponent } from './pages/contact/contact'; 

// Import des deux gardes
import { authGuard } from './guards/auth.guard'; 
import { adminGuard } from './guards/admin.guard'; 

export const routes: Routes = [
  // --- SECTION PUBLIQUE ---
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'Contact', component: ContactComponent }, 

  // --- SECTION PROTÉGÉE (Utilisateurs connectés) ---
  { 
    path: 'Event', 
    component: EventComponent, 
    canActivate: [authGuard] 
  },
  { 
    path: 'Category', 
    component: CategoryComponent, 
    canActivate: [authGuard] 
  },

  // --- SECTION PARTICIPANT ---
  { path: 'confirm-reservation', component: ConfirmReservationComponent },

  // --- SECTION ADMINISTRATION (Sécurisée par AdminGuard) ---
  { 
    path: 'admin', 
    component: AdminDashboardComponent, 
    canActivate: [adminGuard] 
  },
  { 
    path: 'admin/reservations', 
    component: ReservationComponent, 
    canActivate: [adminGuard] 
  },

  // --- REDIRECTION ---
  { path: '**', redirectTo: '' }
];