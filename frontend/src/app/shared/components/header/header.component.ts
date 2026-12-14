import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@app/core/services/auth.service';
import { CartService } from '@app/core/services/cart.service';
import { TranslationService } from '@app/core/services/translation.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  public authService = inject(AuthService);
  public cartService = inject(CartService);
  private router = inject(Router);
  public translationService = inject(TranslationService);

  isMobileMenuOpen = signal(false);

  toggleMenu(): void {
    this.isMobileMenuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  switchLanguage(): void {
    this.translationService.toggleLanguage();
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
