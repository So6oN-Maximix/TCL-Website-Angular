import { Component, inject } from "@angular/core";
import { ToastService } from "../../services/toast";

@Component({
  selector: "app-toast",
  templateUrl: "./toast.html",
  styleUrl: "./toast.css",
})
export class Toast {
  protected toastService = inject(ToastService);
}