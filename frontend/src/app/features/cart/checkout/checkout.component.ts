import { Component, signal, inject } from "@angular/core";
import { CommonModule, CurrencyPipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { TranslationService } from "@app/core/services/translation.service";
import { CartService } from "@app/core/services/cart.service";
import { OrderService } from "@app/core/services/order.service";
import { AuthService } from "@app/core/services/auth.service";
import { Order } from "@app/core/models/order.model";

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink, CurrencyPipe, RouterLinkActive],
    templateUrl: './checkout.component.html',
    styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
    private router = inject(Router);
    private cartService = inject(CartService);
    private orderService = inject(OrderService);
    private authService = inject(AuthService);

    public submitting = signal(false);
    public errorMessage = signal<string | null>(null);
    public completedOrder = signal<Order |null>(null);
    public translationService = inject(TranslationService);

    public formData = {
        fullName: this.authService.currentUser()?.name || '',
        email: this.authService.currentUser()?.email || '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        paymentMethod: 'card',
        notes: ''
    };

    public onSubmitCheckout(): void {
        this.errorMessage.set(null);

        if (this.cartService.cartItems().length === 0) {
            this.errorMessage.set('Tu carrito está vacío.');
            return;
        }

        if (!this.formData.fullName.trim() || !this.formData.address.trim() ||!this.formData.city.trim()) {
            this.errorMessage.set('Completa al menos el nombre, la direccion y la ciudad.');
            return;
        }

        this.submitting.set(true);

        this.orderService.checkout({
            customer: {
                fullName: this.formData.fullName.trim(),
                email: this.formData.email.trim(),
                phone: this.formData.phone.trim(),
                address: this.formData.city.trim(),
                city: this.formData.postalCode.trim(),
                postalCode: this.formData.postalCode.trim()
            },
            paymentMethod: this.formData.paymentMethod,
            notes: this.formData.notes.trim()
        }).subscribe({
            next: (res) => {
                this.submitting.set(false);
                this.completedOrder.set(res.order);
            },
            error: (err) => {
                this.submitting.set(false);
                this.errorMessage.set(
                    err?.error?.message ||'No se pudo completar el pedido.'
                );
            }
        });
    }

    public goToOrders(): void {
        this.router.navigate(['/orders']);
    }
}