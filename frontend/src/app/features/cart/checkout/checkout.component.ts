import { Component, signal, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { TranslateService } from "@ngx-translate/core";

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './checkout.component.html',
    styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
    public translationService = inject(TranslateService)

    paymentData = {
        cardNumber: '4242 •••• •••• 4242',
        cardHolder: 'Dayla Client',
        expiry: '12/28',
        cvv: '123'
    };

    isProcesing = signal(false);
    errorMessage = signal('');
    successMessage = signal('');

    constructor(
        private http: HttpClient,
        private router: Router
    ) {}

    processMockPayment(): void {
        this.isProcesing.set(true);
        this.errorMessage.set('');

        const payload = {
            ...this.paymentData,
            items: [{ name: 'Joya Exclusiva Daylia', price: 150 }],
            totalAmount: 150
        };

        this.http.post('http:localhost:3000/api/checkout/pay', payload)
            .subscribe({
                next: (response: any) => {
                    this.isProcesing.set(false);
                    this.successMessage.set(`¡Pago exitoso! ID de pedido: ${response.orderId}`);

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
}