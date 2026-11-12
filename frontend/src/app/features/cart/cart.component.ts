import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService, CartItem } from '@app/core/services/cart.service';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent {
  protected cartService = inject(CartService);

  incrementQuantity(item: CartItem): void {
    this.cartService.addToCart(item.product);
  }

  decrementQuantity(item: CartItem): void {
    if (!item.product.id) return;
    this.cartService.decrementQuantity(item.product.id);
  }

  removeItem(productId: string): void {
    if (!productId) return;
    this.cartService.removeFromCart(productId);
  }

  onCheckout(): void {
    console.log('Procesando orden de compra segura por un valor total de: ', this.cartService.totalPrice());
  }
}
