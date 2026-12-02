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
  
  getProductId(item: CartItem | any): string {
    if (!item) return '';
    if (typeof item === 'string') return item.trim();
    return String(
      item.productId ??
      item.product?.id ??
      item.product?._id ??
      item.id ??
      item._id ??
      ''
    ).trim();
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

  removeItem(ItemOrId: any): void {
    const id = this.getProductId(ItemOrId);
    if (!id) {
      this.toastService.showError(undefined, 'toast.genericError');
      return;
    }
    this.cartService.removeFromCart(id);
    this.toastService.showSuccess(
      'cart.itemRemovedTitle',
      this.translationService.translate('cart.itemRemovedMsg')
    );
  }

  proceedToCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}
