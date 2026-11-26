import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, of, tap } from 'rxjs';

const API = 'http://localhost:8080';

@Injectable({ providedIn: 'root' })
export class AuthService {
	private http = inject(HttpClient);
	user = signal<any | null>(null);
	loaded = signal(false);

	login(body: { email: string; password: string }) { return this.http.post<any>(`${API}/auth/login`, body).pipe(tap(u => this.user.set(u))); }

	me() {
		return this.http.get<any>(`${API}/auth/me`).pipe(
			tap(u => this.user.set(u)),
			catchError(() => { this.user.set(null); return of(null); }),
    		finalize(() => this.loaded.set(true))
		);
	}

	logout() { return this.http.post(`${API}/auth/logout`, {}).pipe(tap(() => this.user.set(null))); }
}