import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '@app/core/services/cart.service';
import { CartItem } from '@app/core/models/cart-item.model';
import { TranslationService } from '@app/core/services/translation.service';
import { ToastService } from '@app/core/services/toast.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent {
  public cartService = inject(CartService);
  public translationService = inject(TranslationService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  getProductId(item: CartItem | string | Record<string, unknown>): string {
    if (!item) return '';
    if (typeof item === 'string') return item.trim();

    const record = item as Record<string, unknown>;
    const product = (record['product'] as Record<string, unknown> | undefined) ?? undefined;
    const rawId = record['productId'] ?? product?.['id'] ?? product?.['_id'] ?? record['id'] ?? record['_id'] ?? '';

    return typeof rawId === 'string' || typeof rawId === 'number' ? String(rawId).trim() : '';
  }

  incrementQuantity(productId?: string): void {
    if (productId) {
      this.cartService.incrementQuantity(productId);
    }
  }

  decrementQuantity(productId?: string): void {
    if (productId) {
      this.cartService.decrementQuantity(productId);
    }
  }

  removeItem(ItemOrId: CartItem | string | Record<string, unknown>): void {
    const id = this.getProductId(ItemOrId);
    if (!id) {
      this.toastService.showError(undefined, 'toast.genericError');
      return;
    }
    this.cartService.removeFromCart(id);
    this.toastService.showSuccess('cart.itemRemovedTitle', this.translationService.translate('cart.itemRemovedMsg'));
  }

  proceedToCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}
