import { HttpClient } from "@angular/common/http";
import { Component, computed, inject, Query, signal } from "@angular/core";
import { Title } from "@angular/platform-browser";
import { ToastService } from "../../services/toast";
import { Team } from "../../cors/models/team.model";
import { FormsModule } from "@angular/forms";
import { User } from "../../cors/models/user.model";
import { UpperCasePipe } from "@angular/common";

type AddTeam = { name: string, category: string, division: string, matchDay: string, captain: User | null };

@Component({
	selector: "app-teams",
	imports: [FormsModule, UpperCasePipe],
	templateUrl: "./teams.html",
	styleUrl: "./teams.css",
})

export class Teams {
	private http = inject(HttpClient);
	private toast = inject(ToastService);
	private normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

	teams = signal<Team[]>([]);
	members = signal<User[]>([]);
	selectedTeam = signal<Team | null>(null);

	showDeleteForm = signal(false);
	showAddTeamModal = signal(false);
	addTeamData : AddTeam = { name: "", category: "HOMMES", division: "", matchDay: "Dimanche", captain: null };

	captainQuery = signal("");
	captainFiltered = computed(() => {
		const q = this.normalize(this.captainQuery().trim());
		if (!q) return this.members();
		return this.members()
			.filter(m => !m.team)
			.filter(m => m.id !== this.selectedTeam()?.captain.id)
			.filter(m => this.normalize(`${m.firstName} ${m.lastName} ${m.email}`)
			.includes(q)
		);
	});
	playersQuery = signal("");
	playersFiltered = computed(() => {
		const q = this.normalize(this.playersQuery().trim());
		if (!q) return this.members();
		return this.members()
			.filter(m => {
				const currentMembers = this.selectedTeam()?.members ?? [];
				return !currentMembers.some(tm => tm.id === m.id);
			})
			.filter(m => !m.team)
			.filter(m => this.normalize(`${m.firstName} ${m.lastName} ${m.email}`)
			.includes(q)
		);
	});

	constructor(title: Title) { title.setTitle("Administration Equipes - TCL"); }
	ngOnInit() { this.loadTeams(); this.loadMembers(); }

	loadTeams() { this.http.get<Team[]>("http://localhost:8080/teams").subscribe({ next: data => this.teams.set(data) }); }
	loadMembers() { this.http.get<User[]>("http://localhost:8080/users").subscribe({ next: data => this.members.set(data) }); }
	toggleModifyTeam(team?: Team) {
		console.log(team);
		if (team) this.selectedTeam.set({ ...team });
		else this.selectedTeam.set(null);
	}
	toggleAddTeam() { this.showAddTeamModal.update(v => !v); }
	toggleDeleteForm() { this.showDeleteForm.update(v => !v); }

	deleteTeam() {
		if (!this.selectedTeam()?.id) {
			this.toast.send("Equipe sélectionnée introuvable", "info");
			return;
		}
		this.http.delete(`http://localhost:8080/teams/delete/${this.selectedTeam()?.id}`).subscribe({
			next: () => {
				this.toast.send("Equipe supprimée");
				this.showDeleteForm.set(false);
				this.selectedTeam.set(null);
				this.loadTeams();
				this.loadMembers();
			},
			error: err => {
				console.error(err);
				this.toast.send("Erreur lors de la suppression de l'équipe", "error");
			}
		});
	}

	affectAddCaptain(captain: User) {
		this.addTeamData.captain = captain;
		this.captainQuery.set("");
	}
	addTeam() {
		if (!this.addTeamData.name || !this.addTeamData.category || !this.addTeamData.division || !this.addTeamData.matchDay || !this.addTeamData.captain) {
			this.toast.send("Champs manquants", "info");
			return;
		}
		const payload = { name: this.addTeamData.name, category: this.addTeamData.category, division: this.addTeamData.division, matchDay: this.addTeamData.matchDay, captainId: this.addTeamData.captain.id };
		console.log(payload);
		this.http.post("http://localhost:8080/teams/add", payload).subscribe({
			next: () => {
				this.toast.send("Equipe créér");
				this.loadTeams();
				this.loadMembers();
				this.showAddTeamModal.set(false);
				this.addTeamData = { name: "", category: "HOMMES", division: "", matchDay: "Dimanche", captain: null };
			},
			error: error => {
				console.error(error);
				this.toast.send("Erreur lors de la création de l'équipe", "error");
			}
		});
	}

	affectCaptain(member: User) {
		this.selectedTeam.update(team => {
			if (!team) return null;
			const currentMembers = team.members ?? [];
    		const alreadyInTeam = currentMembers.some(m => m.id === member.id);
			return {
				...team,
				captain: { ...member },
				members: alreadyInTeam ? currentMembers : [...currentMembers, member]
			};
		});
		this.captainQuery.set("");
	}
	addPlayer(member: User) {
		this.selectedTeam.update(team => {
			if (!team) return null;
			const currentMembers = team.members ?? [];
    		const alreadyInTeam = currentMembers.some(m => m.id === member.id);
			if (alreadyInTeam) {
				this.toast.send("Joueur déjà dans l'équipe", "info");
				return team;
			}
			return {
				...team,
				members: [...currentMembers, member]
			}
		});
		this.playersQuery.set("");
	}
	removePlayer(member: User) {
		this.selectedTeam.update(team => {
			if (!team) return null;
			if (team.captain.id === member.id) {
				this.toast.send("Vous ne pouvez pas retirer le capitine de l'équipe", "info");
				return team;
			}
			return {
				...team,
				members: team.members.filter(m => m.id !== member.id)
			}
		});
	}

	saveInfos() {
		const team = this.selectedTeam();
		if (!team) {
			this.toast.send("Equipe sélectionnée introuvable", "error");
			return;
		}
		const isCaptainInTeam = team.members.some(m => m.id === team.captain.id);
		if (!isCaptainInTeam) {
			this.toast.send("Le capitaine doit être dans l'équipe", "info");
			return
		}
		const payload = {
			id: team.id,
			name: team.name,
			category: team.category,
			division: team.division,
			matchDay: team.matchDay,
			isEngaged: team.isEngaged,
			captainId: team.captain.id,
			memberIds: (team.members ?? []).map(m => m.id)
		};
		this.http.patch("http://localhost:8080/teams/save", payload).subscribe({
			next: () => {
				this.teams.update(list => list.map(t => (t.id === team.id ? team : t)));
				this.loadMembers();
				this.selectedTeam.set(null);
				this.toast.send("Informations enregistrées")
			},
			error: err => {
				console.error(err);
				this.toast.send("Erreur lors de la sauvegarde des informations", "error")
			}
		});
	}
}