import { Component, computed, inject, signal } from "@angular/core";
import { START_HOURS, END_HOURS } from "../../app.constants";
import { Title } from "@angular/platform-browser";
import { DatePipe, TitleCasePipe } from "@angular/common";
import { Court, COURT_TYPE, CourtType } from "../../cors/models/court.model";
import { FormsModule } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { ToastService } from "../../services/toast";
import { AuthService } from "../../services/auth.service";
import { Indisponibility } from "../../cors/models/indisponibility.model";

@Component({
	selector: "app-indisponibilities",
	imports: [FormsModule, DatePipe, TitleCasePipe],
	templateUrl: "./indisponibilities.html",
	styleUrl: "./indisponibilities.css",
})

export class Indisponibilities {
	private http = inject(HttpClient);
	private auth = inject(AuthService);
	private toast = inject(ToastService);

	readonly START_HOURS = START_HOURS;
	readonly END_HOURS = END_HOURS;
	readonly COURT_TYPE = COURT_TYPE;

	indisponibilities = signal<Indisponibility[]>([]);

	selectedDay = signal<Date>(new Date());
	currentWeek = signal<Date[]>(this.getWeekDays(new Date()));

	courts = signal<Court[]>([]);
	isEditing = signal(false);
	showDeleteModal = signal(false);
	showBlockModal = signal(false);
	showUnblockModal = signal(false);
	selectedIndispo = signal<Indisponibility | null>(null);
	
	showAddCourtModal = signal(false);
	courtData: Court = { id: 0, name: "", type: "INTERIEUR" };
	selectedCourt = signal<Court | null>(null);

	selectedHour = signal<number>(0);
	blockHourReason = "";
	
	days = [
		{ label: 'L', value: 1 },
		{ label: 'M', value: 2 },
		{ label: 'M', value: 3 },
		{ label: 'J', value: 4 },
		{ label: 'V', value: 5 },
		{ label: 'S', value: 6 },
		{ label: 'D', value: 0 },
	];
	showRecuringBlock = signal(false);
	selectedDays = signal<Number[]>([]);
	selectedEnd = signal<string>("on-date");
	recurringBlockData = {
		courtId: 0,
		reason: "",
		startHour: 0,
		endHour: 0,
		startDate: "",
		endDate: "",
		count: 0
	};
	
	constructor(title: Title) { title.setTitle("Indisponibilités - TCL"); }
	ngOnInit() {
		this.loadCourts();
		this.loadIndisponibilities();
	}

	loadCourts() {
		this.http.get<Court[]>("http://localhost:8080/courts").subscribe({
			next: data => {
				this.courts.set(data);
				this.selectedCourt.set(this.courts()[0]);
				this.loadRecuringBlockData();
			}
		});
	}
	loadIndisponibilities() {
		this.http.get<Indisponibility[]>("http://localhost:8080/indisponibilities").subscribe({
			next: data => {
				this.indisponibilities.set(
					data.filter(indispo => indispo.court.id === this.selectedCourt()?.id)
						.filter(indispo => new Date(indispo.startDate) > new Date())
				);
			}
		});
	}
	loadRecuringBlockData() {
		this.recurringBlockData = {
			courtId: this.courts()[0].id,
			reason: "",
			startHour: START_HOURS,
			endHour: START_HOURS + 1,
			startDate: "",
			endDate: "",
			count: 0
		};
	}

	range(start: number, end: number): number[] { return Array.from({ length: end - start + 1 }, (_, i) => start + i); }
	getWeekDays(referenceDate: Date): Date[] {
		const date = new Date(referenceDate);
		const day = date.getDay();
		const diffToMonday = day === 0 ? -6 : 1 - day;

		const monday = new Date(date);
		monday.setDate(date.getDate() + diffToMonday);
		monday.setHours(0, 0, 0, 0);

		return Array.from({ length: 7 }, (_, i) => {
			const d = new Date(monday);
			d.setDate(monday.getDate() + i);
			return d;
		});
	}
	weekLabel = computed(() => {
		const days = this.currentWeek();
		const start = days[0];
		const end = days[6];

		const sameMonth = start.getMonth() === end.getMonth();
		const sameYear = start.getFullYear() === end.getFullYear();

		const startFmt = new Intl.DateTimeFormat("fr-FR", {
			day: "numeric",
			month: sameMonth ? undefined : "short",
			year: sameYear ? undefined : "numeric",
		}).format(start);

		const endFmt = new Intl.DateTimeFormat("fr-FR", {
			day: "numeric",
			month: "short",
			year: "numeric",
		}).format(end);

		return `${startFmt} - ${endFmt}`;
	});

	isSelectedDay(date: Date): boolean {
		if (date.getFullYear() !== this.selectedDay().getFullYear()
			|| date.getMonth() !== this.selectedDay().getMonth()
			|| date.getDate() !== this.selectedDay().getDate()
		) return false;
		return true;
	}

	isCurrentRealWeek() {
		const today = (new Date()).toDateString();
		return this.currentWeek().some(date => date.toDateString() === today);
	}

	isBeforeNow(day: Date) {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		return day < today;
	}

	isHourPassed(hour: number) { return hour <= (new Date()).getHours() && this.selectedDay() <= new Date(); }

	switchWeek(change: number) {
		const nextDate = new Date(this.selectedDay());
		nextDate.setDate(nextDate.getDate() + 7 * change);
		this.selectedDay.set(nextDate);
		this.currentWeek.set(this.getWeekDays(nextDate));
	}

	toggleAddForm() {
		this.isEditing.set(false);
		this.courtData = { id: 0, name: "", type: "INTERIEUR" };
		this.showAddCourtModal.update(v => !v);
	}
	addCourt() {
		const addCourt = this.courtData;
		if (!addCourt.name || !addCourt.type) {
			this.toast.send("Champs manquants", "info");
			return;
		}
		if (this.isEditing()) {
			this.http.patch("http://localhost:8080/courts/save", addCourt).subscribe({
				next: () => {
					this.isEditing.set(false);
					this.courtData = { id: 0, name: "", type: "INTERIEUR" };
					this.toast.send("Court sauvegardé");
					this.showAddCourtModal.set(false);
					this.loadCourts();
				},
				error: err => {
					console.error(err);
					this.toast.send("Erreur lors de la sauvegarde du court", "error");
				}
			});
			return;
		}

		const payload = { name: this.courtData.name, type: this.courtData.type }
		this.http.post("http://localhost:8080/courts/add", payload).subscribe({
			next: () => {
				this.toast.send("Court ajouté");
				this.courtData = { id: 0, name: "", type: "INTERIEUR" };
				this.showAddCourtModal.set(false);
				this.loadCourts();
			},
			error: err => {
				console.error(err);
				this.toast.send("Erreur lors de la création du court", "error")
			}
		});
	}

	editCourt(court: Court) {
		this.isEditing.set(true);
		this.courtData = { ...court };
		this.showAddCourtModal.set(true);
	}

	toggleDeleteModal() { this.showDeleteModal.update(v => !v); }
	deleteCourt() {
		const selectedCourt = this.selectedCourt();
		if (!selectedCourt?.id || selectedCourt?.id === 0) {
			this.toast.send("Identifiant du court introuvable", "error");
			return;
		}
		this.http.delete(`http://localhost:8080/courts/delete/${selectedCourt.id}`).subscribe({
			next: () => {
				this.selectedCourt.set(this.courts()[0] ?? null);
				this.showDeleteModal.set(false);
				this.courtData = { id: 0, name: "", type: "INTERIEUR" };
				this.toast.send("Court supprimé");
				this.loadCourts();
			}
		});
	}

	block() {
		if (!this.blockHourReason) {
			this.toast.send("Veuillez saisir une raison", "info");
			return;
		}
		if (!this.selectedCourt()?.id || !this.selectedDay() || !this.selectedHour()) {
			this.toast.send("Champs manquants", "info");
			return;
		}
		const startDate = new Date(this.selectedDay());
		startDate.setHours(this.selectedHour());
		const payload = {
			courtId: this.selectedCourt()?.id,
			reason: this.blockHourReason,
			startDate,
			userId: this.auth.user()?.id
		}
		this.http.post("http://localhost:8080/indisponibilities/add", payload).subscribe({
			next: () => {
				this.blockHourReason = "";
				this.selectedHour.set(0);
				this.showBlockModal.set(false);
				this.toast.send("Indisponibilité ajoutée");
				this.loadIndisponibilities();
			},
			error: err => {
				console.error(err);
				this.toast.send("Erreur lors de la création de l'indisponibilité", "error");
			}
		});
	}

	getIndisponibility(day: Date, hour: number): Indisponibility | undefined {
		const slotStart = new Date(day);
		slotStart.setHours(hour, 0, 0, 0);

		const slotEnd = new Date(day);
		slotEnd.setHours(hour + 1, 0, 0, 0);

		return this.indisponibilities().find(indispo => {
			const indispoStart = new Date(indispo.startDate);
			const indispoEnd = new Date(indispo.startDate);
			indispoEnd.setHours(indispoEnd.getHours() + 1);
			return indispoStart < slotEnd && indispoEnd > slotStart;
		});
	}

	changeSelectedCourt(court: Court) {
		this.selectedCourt.set(court);
		this.loadIndisponibilities();
	}

	addOneHour(date: Date | undefined) {
		if (!date) return
		const d = new Date(date);
		d.setHours(d.getHours() + 1);
		return d;
	}

	openMenu(hour: number, indispo: Indisponibility | undefined, isBlock: boolean) {
		if (isBlock) {
			if (!indispo) return;
			this.showUnblockModal.set(true);
			this.selectedIndispo.set(indispo);
		}
		else this.showBlockModal.set(true);
		this.selectedHour.set(hour);
	}

	unblock(id: number | undefined) {
		if (!id) {
			this.toast.send("Identifiant de l'indisponibilité introuvable", "error");
			return;
		}
		this.http.delete(`http://localhost:8080/indisponibilities/delete/${id}`).subscribe({
			next: () => {
				this.selectedIndispo.set(null);
				this.showUnblockModal.set(false);
				this.toast.send("Indisponibilité supprimée");
				this.loadIndisponibilities();
			},
			error: err => {
				console.error(err);
				this.toast.send("Erreur lors de la suppression de l'indisponibilité", "error");
			}
		});
	}
	

	toggleSelectedDay(day: Number) {
		this.selectedDays.update(days => days.includes(day) ? days.filter(d => d !== day) : [...days, day]);
	}
	recuringBlock() {
		const data = this.recurringBlockData;
		if (!data.courtId || !data.reason.trim() || !data.startDate) {
			this.toast.send("Veuillez remplir tous les champs obligatoires", "info");
			return;
		}
		if (data.endHour <= data.startHour) {
			this.toast.send("L'heure de fin doit être après l'heure de début", "info");
			return;
		}
		if (this.selectedDays().length === 0) {
			this.toast.send("Sélectionnez au moins un jour de la semaine", "info");
			return;
		}
		if (this.selectedEnd() === "on-date" && !data.endDate) {
			this.toast.send("Veuillez sélectionner une date de fin", "info");
			return;
		}
		if (this.selectedEnd() === "after-count" && (!data.count || data.count < 1)) {
			this.toast.send("Veuillez saisir un nombre de semaines valide", "info");
			return;
		}

		const payload = {
			courtId: data.courtId,
			reason: data.reason.trim(),
			startHour: data.startHour,
			endHour: data.endHour,
			daysOfWeek: this.selectedDays(),
			startDate: data.startDate,
			endType: this.selectedEnd(),
			endDate: this.selectedEnd() === "on-date" ? data.endDate : null,
			weeksCount: this.selectedEnd() === "after-count" ? data.count : null,
			userId: this.auth.user()?.id
		};
		this.http.post<Indisponibility[]>("http://localhost:8080/indisponibilities/add-recurring", payload).subscribe({
			next: created => {
				this.toast.send(`${created.length} créneau${created.length > 1 ? "x" : ""} d'indisponibilité créé${created.length > 1 ? "s" : ""}`);
				this.showRecuringBlock.set(false);
				this.selectedDays.set([]);
				this.loadRecuringBlockData();
				this.loadIndisponibilities();
			},
			error: err => {
				console.error(err);
				this.toast.send("Erreur lors de la création des indisponibilités", "error");
			}
		});
	}
}
