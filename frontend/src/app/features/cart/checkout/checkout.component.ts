import { Component, signal, inject, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { TranslationService } from "@app/core/services/translation.service";
import { CartService } from "@app/core/services/cart.service";

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './checkout.component.html',
    styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
    private http = inject(HttpClient);
    private router = inject(Router);
    private cartService = inject(CartService);
    public translationService = inject(TranslationService);

    totalAmount = computed(() => {
        const items = this.cartService.cartItems();
        return items.reduce((acc: number, item: any) => {
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity || item.qty || 1);
            return acc + (price * quantity);
        }, 0);
    })

    paymentData = {
        cardNumber: '4242 •••• •••• 4242',
        cardHolder: 'Dayla Client',
        expiry: '12/28',
        cvv: '123'
    };

    isProcesing = signal(false);
    errorMessage = signal('');
    successMessage = signal('');

    processMockPayment(): void {
        this.isProcesing.set(true);
        this.errorMessage.set('');

        const payload = {
            ...this.paymentData,
            items: [{ name: 'Joya Exclusiva Daylia', price: 150 }],
            totalAmount: this.totalAmount()
        };

        this.http.post('http:localhost:3000/api/checkout/pay', payload)
            .subscribe({
                next: (response: any) => {
                    this.isProcesing.set(false);
                    this.successMessage.set(`¡Pago exitoso! ID de pedido: ${response.orderId}`);

                    if (this.cartService.clearCart) {
                        this.cartService.clearCart();
                    }

                    setTimeout(() => {
                        this.router.navigate(['/catalog']);
                    }, 2500);
                },
                error: (err) => {
                    this.isProcesing.set(false);
                    this.errorMessage.set(err.error?.message || 'Error al procesarel pago simulado.');
                }
            });
    }

    onCardNumberInput(value: string): void {
        if (!value) {
            this.paymentData.cardNumber = '';
            return;
        }

        let cleanned = value.replace(/\D/g, '');

        if (cleanned.length > 16) {
            cleanned = cleanned.substring(0, 16);
        }

        let formatted = '';
        for (let i = 0; i < cleanned.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formatted += ''
            }

            formatted += cleanned[i];
        }

        this.paymentData.cardNumber = formatted;
    }
}