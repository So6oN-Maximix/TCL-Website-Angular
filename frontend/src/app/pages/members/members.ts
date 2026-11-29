import { HttpClient } from "@angular/common/http";
import { Component, computed, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Title } from "@angular/platform-browser";
import { toSignal } from "@angular/core/rxjs-interop";
import { UpperCasePipe } from "@angular/common";

import { ToastService } from "../../services/toast";
import { NOT_ADMIN } from "../../app.constants";
import { GeneralRole, SectionRole, User } from "../../cors/models/user.model";
import { Team } from "../../cors/models/team.model";
import { formatPhoneUX, formatPhoneGlobal } from "../../app.utils";
import { AuthService } from "../../services/auth.service";

@Component({
	selector: "app-members",
	imports: [FormsModule, UpperCasePipe],
	templateUrl: "./members.html",
	styleUrl: "./members.css",
})
export class Members {
	private http = inject(HttpClient);
	private toast = inject(ToastService);
	private auth = inject(AuthService);

	readonly NOT_ADMIN = NOT_ADMIN;
	readonly formatPhoneUX = formatPhoneUX;
	readonly formatPhoneGlobal = formatPhoneGlobal

	members = signal<User[]>([]);
	teams = toSignal(this.http.get<Team[]>("http://localhost:8080/teams"), { initialValue: [] });
	showAddMemberModal = signal(false);
	showDeleteForm = signal(false);
	addMemberData = { firstName: "", lastName: "", email: "", password: "", sexe: true, role: "MEMBRE" as GeneralRole, roleDesc: "DEVELOPPEUR" as SectionRole, licence: "", cotisationPayed: false };
	selectedMember = signal<User | null>(null);
	selectedMainRole = signal<GeneralRole>("VISITEUR");
	selectedAdminTitle = signal<SectionRole>("PRESIDENT");
	showAdminTitleModal = signal(false);
	query = signal("");

	private normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

	filtered = computed(() => {
		const q = this.normalize(this.query().trim());
		if (!q) return this.members();
		return this.members().filter(m => this.normalize(`${m.firstName} ${m.lastName} ${m.email}`).includes(q));
	});
	
	constructor(title: Title) { title.setTitle("Administation Membres - TCL"); }
	ngOnInit() { this.loadMembers(); }

	loadMembers() { this.http.get<User[]>("http://localhost:8080/users").subscribe({ next: data => this.members.set(data) }); }
	toggleAddForm() { this.showAddMemberModal.update(v => !v); }
	toggleDeleteForm() { this.showDeleteForm.update(v => !v); }

	addMember() {
		console.log(this.addMemberData);
		this.http.post("http://localhost:8080/users/add", this.addMemberData).subscribe({
			next: () => {
				this.toggleAddForm();
				this.toast.send("Membre créé");
				this.loadMembers();
			},
			error: error => {
				console.error(error);
				this.toast.send("Impossible de créer le membre", "error");
			}
		});
	}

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

	saveInfos() {
		if (this.selectedMember()?.phone && !formatPhoneGlobal(this.selectedMember()?.phone ?? "")) {
			this.toast.send("Numéro de téléphone incorrect", "info");
			return;
		}
		const body = { ...this.selectedMember(), phone: formatPhoneGlobal(this.selectedMember()?.phone ?? ""), role: this.selectedMainRole() === "ADMIN" ? this.selectedAdminTitle() : this.selectedMainRole() };
		this.http.patch<User>("http://localhost:8080/users/admin-save", body).subscribe({
			next: updated => {
				this.members.update(list => list.map(m => (m.id === updated.id ? updated : m)));
				if (this.auth.user()?.id === updated.id) this.auth.user.set(updated);
				this.toast.send("Informations sauvegardées");
				this.toggleModifyForm();
			},
			error: err => {
				console.error("Erreur HTTP :", err);
				this.toast.send("Impossible de sauvegarder les informations", "error")}
		});
	}

	deleteAccount() {
		if (this.auth.user()?.id === this.selectedMember()?.id) {
			this.toast.send("Vous ne pouvez pas supprimer votre propre compte", "error");
			return;
		}
		this.http.post("http://localhost:8080/users/delete", this.selectedMember()?.id).subscribe({
			next: () => {
				this.members.update(list => list.filter(m => m.id !== this.selectedMember()?.id));
				this.toast.send("Membre supprimé");
				this.toggleModifyForm();
				this.toggleDeleteForm();
			},
			error: error => {
				console.error(error);
				this.toast.send("Erreur lors de la suppression", "error");
			}
		});
	}
}
