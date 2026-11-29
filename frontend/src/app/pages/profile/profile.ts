import { Component, inject, signal } from "@angular/core";
import { Title } from "@angular/platform-browser";
import { Router } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { NOT_ADMIN } from "../../app.constants";
import { formatPhoneGlobal, formatPhoneUX } from "../../app.utils";

import { UpperCasePipe, DatePipe } from "@angular/common";
import { ToastService } from "../../services/toast";
import { FormsModule } from "@angular/forms";
import { HttpClient } from "@angular/common/http";

@Component({
  selector: "app-profile",
  imports: [FormsModule, UpperCasePipe, DatePipe],
  templateUrl: "./profile.html",
  styleUrl: "./profile.css",
})
export class Profile {
  private auth = inject(AuthService);
  private router = inject(Router);
  private http = inject(HttpClient);
  private toast = inject(ToastService);

  readonly NOT_ADMIN = NOT_ADMIN;
  readonly formatPhoneGlobal = formatPhoneGlobal;
  readonly formatPhoneUX = formatPhoneUX;

  profileData = { firstName: "", lastName: "", email: "", phone: "" };

  user = this.auth.user;
  showModifyForm = signal(false);

  constructor(title: Title) { title.setTitle("Profil - TCL"); }
  
  logout() { this.auth.logout().subscribe(() => this.router.navigate(["/"])); }
  toggleModifyForm() {
    const u = this.user();
    if (!this.showModifyForm() && u) {
      this.profileData = {
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        phone: formatPhoneUX(u.phone) ?? ""
      };
    }
    this.showModifyForm.update(v => !v);
  }

  saveInfos() {
    if (this.profileData.phone && !formatPhoneGlobal(this.profileData.phone)) {
      this.toast.send("Numéro de téléphone incorrect", "error");
      return;
    }
    const body = { ...this.profileData, phone: formatPhoneGlobal(this.profileData.phone) };
    this.http.patch("http://localhost:8080/users/save", body).subscribe({
			next: updated => {
        this.auth.user.set(updated);
        this.toast.send("Informations sauvegardées");
        this.showModifyForm.set(false);
      },
			error: err => {
        console.error("Erreur HTTP :", err);
        this.toast.send("Impossible de sauvegarder les informations", "error")}
		});
  }
}
