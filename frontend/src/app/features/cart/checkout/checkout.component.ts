import { Component, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { TranslationService } from "@app/core/services/translation.service";
import { CartService } from "@app/core/services/cart.service";
import { OrderService } from "@app/core/services/order.service";
import { AuthService } from "@app/core/services/auth.service";
import { ToastService } from "@app/core/services/toast.service";
import { Order } from "@app/core/models/order.model";

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './checkout.component.html',
    styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
    private router = inject(Router);
    public cartService = inject(CartService);
    private orderService = inject(OrderService);
    private authService = inject(AuthService);
    private toastService = inject(ToastService);

    public submitting = signal(false);
    public errorMessage = signal<string | null>(null);
    public completedOrder = signal<Order |null>(null);
    public isCvvFocused = signal(false);
    public translationService = inject(TranslationService);

    public formData = {
        fullName: this.authService.currentUser()?.name || '',
        email: this.authService.currentUser()?.email || '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        paymentMethod: 'card' as 'card' | 'paypal' |'transfer',
        cardNumber: '',
        cardHolder: '',
        cardExpiry: '',
        cardCvv: '',
        paypalEmail: this.authService.currentUser()?.email || '',
        transferReference: '',
        notes: ''
    };

    public selectedPaymentMethod(method: 'card' | 'paypal' | 'transfer'): void {
        this.formData.paymentMethod = method;
        this.errorMessage.set(null);
    }

    public onCardNumberInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const digits = input.value.replace(/\D/g, '').slice(0, 16);
        const formatted = digits.replace(/(.{4})/g, '$1 ').trim();

        this.formData.cardNumber = formatted;
        input.value = formatted;
    }

    public onCardExpiryInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const digits = input.value.replace(/\D/g, '').slice(0, 4);
        this.formData.cardExpiry =
            digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    }

    public onCardCvvInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.formData.cardCvv = input.value.replace(/\D/g, '').slice(0, 3);

    }

    public get formattedCardPreview(): string {
        const raw = this.formData.cardNumber.replace(/\s+/g, '');
        const padded = raw.padEnd(16, '•');
        return padded.replaceAll(/(.{4})/g, '$1 ').trim();
    }

    public get cardBrand(): string {
        const raw = this.formData.cardNumber.replace(/\s+/g, '');
        if (raw.startsWith('4')) return 'VISA';
        if (/^5[1-5]/.test(raw) || /^2[2-7]/.test(raw)) return 'MASTERCARD';
        if (/^3[47]/.test(raw)) return 'AMEX';
        return 'DAYLA CARD';
    }

    private validatePaymentDetails(): string | null {
        if (this.formData.paymentMethod === 'card') {
            const digits = this.formData.cardNumber.replace(/\s+/g, '');
            if (digits.length !== 16) {
                return this.translationService.translate('checkout.cardNumberInvalid');
            }

            const holder = String(this.formData.cardHolder ?? '').trim();
            if (!holder) {
                return this.translationService.translate('checkout.cardHolderRequired');
            }

            if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(this.formData.cardExpiry)) {
                return this.translationService.translate('checkout.cardExpiryInvalid');
            }

            if (!/^\d{3}$/.test(this.formData.cardCvv)) {
                return this.translationService.translate('checkout.cvvInvalid');
            }

            if (digits.endsWith('0000')) {
                return 'Pago rechazado por la entidad emisora (simulacion 0000).';
            }
        }

        if (this.formData.paymentMethod === 'paypal') {
            const paypalEmail = String(this.formData.paypalEmail ?? '').trim();
            const emailRegex = /^[^\s@]+@[^|s@]+\.[^\s@]+$/;
            if (!emailRegex.test(paypalEmail)) {
                return this.translationService.translate('login.emailInvalid');
            }
        }

        return null;
    }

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

        const paymentError = this.validatePaymentDetails();
        if (paymentError) {
            this.errorMessage.set(paymentError);
            return;
        }

        this.submitting.set(true);

        const paymentDetails =
            this.formData.paymentMethod === 'card'
                ? {
                    brand: this.cardBrand,
                    last4: this.formData.cardNumber.replace(/\s+/g, '').slice(-4),
                    holder: this.formData.cardHolder.trim(),
                    expiry: this.formData.cardExpiry
                }
                : this.formData.paymentMethod === 'paypal'
                    ? { paypalEmail: this.formData.paypalEmail.trim() }
                    : { transferReference: this.formData.transferReference.trim() || 'DAYLA-TRANSFER' };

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
            paymentDetails,
            notes: this.formData.notes.trim()
        }as any).subscribe({
            next: (res) => {
                this.submitting.set(false);
                this.completedOrder.set(res.order);
                this.toastService.showSuccess(
                    'checkout.confirmedBadge',
                    this.translationService.translate('checkout.confirmedSubtitle'),
                    { labelKey: 'nav.orders', route: '/orders' }
                );
            },
            error: (err) => {
                this.submitting.set(false);
                this.errorMessage.set('No se pudo completar el pedido.');
                this.toastService.showError(err, 'checkout.submitError');
            }
        });
    }

    public goToOrders(): void {
        this.router.navigate(['/orders']);
    }
}