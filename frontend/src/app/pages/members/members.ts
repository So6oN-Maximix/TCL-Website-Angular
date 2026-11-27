import { HttpClient } from "@angular/common/http";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Title } from "@angular/platform-browser";
import { toSignal } from "@angular/core/rxjs-interop";
import { UpperCasePipe } from "@angular/common";

import { ToastService } from "../../services/toast";
import { NOT_ADMIN } from "../../app.constants";
import { SectionRole, User } from "../../cors/models/user.model";
import { Team } from "../../cors/models/team.model";
import { formatPhoneUX } from "../../app.utils";

@Component({
  selector: "app-members",
  imports: [FormsModule, UpperCasePipe],
  templateUrl: "./members.html",
  styleUrl: "./members.css",
})
export class Members {
  private http = inject(HttpClient);
  private toast = inject(ToastService);

  readonly NOT_ADMIN = NOT_ADMIN;
  readonly formatPhoneUX = formatPhoneUX;

  members = toSignal(this.http.get<User[]>("http://localhost:8080/users"), { initialValue: [] });
  teams = toSignal(this.http.get<Team[]>("http://localhost:8080/teams"), { initialValue: [] });
  selectedMember = signal<User | null>(null);
  selectedMainRole = signal<"VISITEUR" | "MEMBRE" | "ADMIN">("VISITEUR");
  selectedAdminTitle = signal<SectionRole>("PRESIDENT");
  showAdminTitleModal = signal(false);
  
  constructor(title: Title) { title.setTitle("Administation Membres - TCL"); }

  toggleModifyForm(member?: User) {
    if (member) {
      this.selectedMember.set({ ...member, phone: formatPhoneUX(member.phone ?? "") ?? ""});
      this.selectedMainRole.set(NOT_ADMIN.includes(member.role) ? member.role as "VISITEUR" | "MEMBRE" : "ADMIN");
      this.selectedAdminTitle.set(!NOT_ADMIN.includes(member.role) ? member.role : "DEVELOPPEUR");
      this.showAdminTitleModal.set(this.selectedMainRole() === "ADMIN");
    }
    else {
      this.selectedMember.set(null);
      this.showAdminTitleModal.set(false);
    }
  }

  onMainRoleChange(newRole: "VISITEUR" | "MEMBRE" | "ADMIN") {
    this.selectedMainRole.set(newRole);
    this.showAdminTitleModal.set(newRole === "ADMIN");
  }

  compareTeams(t1: Team | null, t2: Team | null): boolean { return t1 && t2 ? t1.id === t2.id : t1 === t2; }
}
