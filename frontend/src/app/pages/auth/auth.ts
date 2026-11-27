import { HttpClient } from "@angular/common/http";
import { Component, signal, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Title } from "@angular/platform-browser";
import { Router } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { ToastService } from "../../services/toast";

type Panel = "login" | "signup" | "forgot";

@Component({
	selector: "app-auth",
	imports: [FormsModule],
	templateUrl: "./auth.html",
	styleUrl: "./auth.css",
})
export class Auth {
	private http = inject(HttpClient);
	private router = inject(Router);
	private auth = inject(AuthService);
	private toast = inject(ToastService);

	loading = signal(false);
	panel = signal<Panel>("login");
	error = signal("");

	loginData = { email: "", password: "" };
	signupData = {
		firstName: "", lastName: "", email: "",
		licence: "", phone: "", password: "", confirmPassword: ""
	};
	forgotEmail = "";

	constructor(title: Title) { title.setTitle("Connexion - TCL"); }

	setPanel(p: Panel) {
		this.error.set("");
		this.panel.set(p);
	}

	login() {
		this.loading.set(true);
		this.auth.login(this.loginData).subscribe({
			next: () => {
				this.loading.set(false);
				this.router.navigate(["/profile"]);
			},
			error: () => {
				this.loading.set(false);
				this.toast.send("Identifiants incorrects", "error");
			}
		});
	}

	signup() {
		if (this.signupData.password !== this.signupData.confirmPassword) {
			this.error.set("Les mots de passe ne correspondent pas");
			return;
		}
		const { confirmPassword, ...body } = this.signupData;
		this.http.post("http://localhost:8080/users/add", body).subscribe({
			next: () => this.setPanel("login"),
			error: () => this.error.set("Impossible de créer le compte"),
		});
	}
}
