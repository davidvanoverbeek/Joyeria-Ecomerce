import { Component, signal, inject, computed, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Router } from "@angular/router";
import { TranslationService } from "@app/core/services/translation.service";
import { CartService } from "@app/core/services/cart.service";

interface PayResponse {
    success?: boolean,
    succes?: boolean,
    message?: string,
    orderId: string,
    receiptUrl?: string,
    reciptUrl: string
}

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './checkout.component.html',
    styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);
    private router = inject(Router);
    private cartService = inject(CartService);
    public translationService = inject(TranslationService);

    checkoutForm!: FormGroup;
    isProcessing = false;
    errorMessage = '';
    successMessage = '';

    totalAmount = computed(() => this.cartService.totalPrice())

    ngOnInit(): void {
        this.checkoutForm = this.fb.group({
            cardNumber: ['', [Validators.required, Validators.minLength(19)]],
            cardHolder: ['', [Validators.required, Validators.minLength(3)]],
            expiry: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)]],
            cvv: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(4)]],

            address: ['', [Validators.required, Validators.minLength(5)]],
            city: ['', [Validators.required, Validators.minLength(2)]],
            postalCode: ['', [Validators.required, Validators.pattern(/^[0-9]{5}$/)]]
        });
    }

    formatCardNumber(event: any): void {
        const input = event.target;
        const selectionStart = input.selectionStart;
        const originalValue = input.value;

        let cleanNumbers = originalValue.replace(/\D/g, '');
        if (cleanNumbers.length > 16) {
            cleanNumbers = cleanNumbers.substring(0, 16);
        }

        let formatted = '';
        for (let i = 0; i < cleanNumbers.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formatted += ' ';
            }

            formatted += cleanNumbers[i];
        }

        this.checkoutForm.get('cardNumber')?.setValue(formatted, { emitEvent: false });

        const digitsBeforeCursor = originalValue.substring(0, selectionStart).replace(/\D/g, '').length;
        input.value = formatted;

        let newCursorPosition = 0;
        let digitCount = 0;
        for (let i = 0; i < formatted.length; i++ ) {
            if (formatted[i] !== ' ') {
                digitCount++;
            }
            if (digitCount <= digitsBeforeCursor) {
                newCursorPosition = i + 1;
            } else {
                break;
            }
        }

        input.setSelectionRange(newCursorPosition, newCursorPosition);
    }

    formatExpiry(event: any): void {
        const input = event.target;
        const selectionStart = input.selectionStart;
        const originalValue = input.value;

        let cleanNumbers = originalValue.replace(/\D/g, '');

        if (cleanNumbers.length > 4) {
            cleanNumbers = cleanNumbers.substring(0, 4);
        }

        let formatted = '';
        for (let i = 0; i < cleanNumbers.length; i++) {
            if (i === 2) {
                formatted += '/';
            }
            formatted += cleanNumbers[i];
        }

        this.checkoutForm.get('expiry')?.setValue(formatted, { emitEvent: false });

        const digitsBeforeCursor = originalValue.substring(0, selectionStart).replace(/\D/g, '').length;
        input.value = formatted;

        let newCursorPosition = 0;
        let digitCount = 0;
        for (let i = 0; i < formatted.length; i++) {
            if (formatted[i] !== '/') {
                digitCount++;
            }
            if (digitCount <= digitsBeforeCursor) {
                newCursorPosition = i + 1;
            } else {
                break;
            }
        }

        input.setSelectionRange(newCursorPosition, newCursorPosition);
    }

    onSubmit(): void {
        if (this.checkoutForm.invalid) {
            this.checkoutForm.markAllAsTouched();
            this.errorMessage = 
                this.translationService.translate('checkout.errorForm') || 
                'Por favor. completa correctamente todos los campos.';
            return;
        }

        if (this.cartService.cartItems().length === 0) {
            this.errorMessage = 'Tu carrito está vacío.'
            return;
        }

        this.isProcessing = true;
        this.errorMessage = '';
        this.successMessage = '';

        const formValue = this.checkoutForm.getRawValue();
        const payload = {
            ...formValue,
            shippingAddress: {
                address: formValue.address,
                city: formValue.city,
                postalCode: formValue.postalCode
            },
            items: this.cartService.cartItems(),
            totalAmount: this.totalAmount() 
        };

        const token =
            localStorage.getItem('dayla_token') ||
            localStorage.getItem('token') ||
            localStorage.getItem('auth_token');

        const headers = token
            ? new HttpHeaders({ Authotization: `Bearer ${token}` })
            : undefined;

        this.http
            .post<PayResponse>('http://localhost:3000/api/checkout/pay', payload, { headers })
            .subscribe({
                next: (response: any) => {
                    this.isProcessing = false;
                    this.successMessage = `¡Pago exitoso! ID de pedido: ${response.orderId}`;

                    if (typeof(this.cartService as any).markCartAsCleared === 'function') {
                        (this.cartService as any).markCartAsCleared();
                    } else if (typeof this.cartService.clearCart === 'function') {
                        this.cartService.clearCart();
                    }

                    setTimeout(() => {
                        this.router.navigate(['/catalog']);
                    }, 2500);
                },
                error: (err) => {
                    this.isProcessing = false;
                    this.errorMessage = err.error?.message || 'Error al procesar el pago simulado.';
                }
            });
    }
}