import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private auth = inject(AuthService);
  private router = inject(Router);

  constructor(title: Title) { title.setTitle("Profil - TCL"); }
  
  logout() { this.auth.logout().subscribe(() => this.router.navigate(['/'])); }
}
