import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '@app/core/services/cart.service';
import { CartItem } from '@app/core/models/cart-item.model';
import { TranslationService } from '@app/core/services/translation.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent {
  public cartService = inject(CartService);
  public translationService = inject(TranslationService);
  
  constructor (
    private router: Router
  ) {}

  getProductId(item: any): string {
    if (!item) return '';
    if (typeof item === 'string') return item;
    if (item.product) {
      return item.product.id || item.product._id || '';
    }
    return item.id || item._id || '';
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
    if (!id) return;
    this.cartService.removeFromCart(id);
  }

  proceedToCheckout(): void {
    this.router.navigate(['/checkout']);
  }

  onCheckout(): void {
    console.log('Procesando orden de compra segura por un valor total de: ', this.cartService.totalPrice());
  }
}
