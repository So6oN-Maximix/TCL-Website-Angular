import { Injectable, signal } from "@angular/core";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

@Injectable({ providedIn: "root" })
export class ToastService {
  private readonly _toasts = signal<ToastItem[]>([]);
  readonly toasts = this._toasts.asReadonly();

  send(message: string, type: ToastType = "success", timeout = 3500) {
    const id = Math.random().toString(36).substring(2, 9);
    this._toasts.update(list => [...list, { id, message, type }]);
    setTimeout(() => this.remove(id), timeout);
  }

  remove(id: string) { this._toasts.update(list => list.filter(t => t.id !== id)); }
}