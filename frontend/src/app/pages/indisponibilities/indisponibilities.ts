import { Component, computed, signal } from "@angular/core";
import { START_HOURS, END_HOURS } from "../../app.constants";
import { Title } from "@angular/platform-browser";
import { DatePipe, TitleCasePipe } from "@angular/common";

@Component({
	selector: "app-indisponibilities",
	imports: [DatePipe, TitleCasePipe],
	templateUrl: "./indisponibilities.html",
	styleUrl: "./indisponibilities.css",
})

export class Indisponibilities {
	readonly START_HOURS = START_HOURS;
	readonly END_HOURS = END_HOURS;

	selectedDay = signal<Date>(new Date());
	currentWeek = signal<Date[]>(this.getWeekDays(new Date()));
	
	constructor(title: Title) { title.setTitle("Indisponibilités - TCL"); }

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

	switchWeek(change: number) {
		this.selectedDay().setDate(this.selectedDay().getDate() + 7 * change);
		this.currentWeek.set(this.getWeekDays(this.selectedDay()));
	}
}
