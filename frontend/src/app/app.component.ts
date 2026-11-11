import { Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { HeaderComponent } from "./shared/components/header/header.component";
import { AuthService } from "./core/services/auth.service";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  template: `
    <!-- Añadimos el Header en la parte superior global -->
    <app-header></app-header>

    <!-- Renderizado dinámico de las visitas del Router -->
    <router-outlet></router-outlet>
  `
})
export class AppComponent {
  public authService = inject(AuthService);
}