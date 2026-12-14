import { 
    Component, 
    signal, 
    ViewChild, 
    inject, 
    ElementRef,
    AfterViewInit,
    OnDestroy
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { TranslationService } from "@app/core/services/translation.service";
import { CartService } from "@app/core/services/cart.service";
import { OrderService } from "@app/core/services/order.service";
import { AuthService } from "@app/core/services/auth.service";
import { ToastService } from "@app/core/services/toast.service";
import { Order } from "@app/core/models/order.model";
import type { StripeCardElementOptions, StripeElementsOptions } from "@stripe/stripe-js";
import { Atropos } from "atropos";
import { 
    StripeService,
    StripeCardGroupDirective,
    StripeCardNumberComponent,
    StripeCardExpiryComponent,
    StripeCardCvcComponent
} from "ngx-stripe";

@Component({
    selector: 'app-checkout',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule, 
        RouterLink,
        StripeCardGroupDirective,
        StripeCardNumberComponent,
        StripeCardExpiryComponent,
        StripeCardCvcComponent
    ],
    templateUrl: './checkout.component.html',
    styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
    @ViewChild(StripeCardNumberComponent) cardNumberElement?: StripeCardNumberComponent;
    @ViewChild(StripeCardExpiryComponent) cardExpiryElement?: StripeCardExpiryComponent;
    @ViewChild(StripeCardCvcComponent) cardCvcElement?: StripeCardCvcComponent;
    @ViewChild('cardAtropos') set atroposContainer(el: ElementRef<HTMLElement> | undefined) {
        this.atroposEl = el;
        if (el?.nativeElement && !this.atroposInstance) {
//            this.initAtropos();
        }
    }
    
    private atroposEl?: ElementRef<HTMLElement>;
    private atroposInstance?: ReturnType<typeof Atropos>;
    
    private router = inject(Router);
    private stripeService = inject(StripeService);
    public cartService = inject(CartService);
    private orderService = inject(OrderService);
    private authService = inject(AuthService);
    private toastService = inject(ToastService);
    
    public lastAutoFilledName= '';
    public submitting = signal(false);
    public errorMessage = signal<string | null>(null);
    public completedOrder = signal<Order |null>(null);
    public isCvvFocused = signal(false);
    public translationService = inject(TranslationService);
    
    public elementsOptions: StripeElementsOptions = {
        appearance: {
            theme: 'stripe'
        }
    };

    public cardBrand = signal<string>('STRIPE CARD');
    public cardLast4 = signal<string>('••••');
    public cardExpiryPreview = signal<string>('MM/AA');
    private cardComplete = {
        number: false,
        expiry: false,
        cvc: false
    };

    public cardOptions: StripeCardElementOptions = {
        style: {
            base: {
                color: '#1a1a1a',
                fontFamily: '"Montserrat", "Helvetica Neue", "Arial", sans-serif',
                fontSize: '15px',
                fontSmoothing: 'antialiased',
                '::placeholder': {
                    color: '#8c8c8c'
                }
            },
            invalid: {
                color: '#b71c1c',
                iconColor: '#b71c1c'
            }
        }
    };

    public formData = {
        fullName: this.authService.currentUser()?.name || '',
        email: this.authService.currentUser()?.email || '',
        phone: '',
        address: '',
        city: '',
        postalCode: '',
        paymentMethod: 'card' as 'card' | 'paypal' |'transfer',
        cardHolder: this.authService.currentUser()?.name || '',
        paypalEmail: this.authService.currentUser()?.email || '',
        transferReference: '',
        notes: ''
    };

    public ngAfterViewInit(): void {
        this.initAtropos();
    }

    private initAtropos(): void {
        if (!this.atroposEl?.nativeElement || this.atroposInstance) {
            return;
        }

        this.atroposInstance = Atropos({
            el: this.atroposEl.nativeElement,
            activeOffset: 40,
            shadowScale: 1.05,
            rotateXMax: 12,
            rotateYMax: 12
        });
    }

    public ngOnDestroy(): void {
        this.atroposInstance?.destroy();
        this.atroposInstance = undefined;
    }

    public selectedPaymentMethod(method: 'card' | 'paypal' | 'transfer'): void {
        this.formData.paymentMethod = method;
        this.errorMessage.set(null);

        if (method !== 'card' && this.atroposInstance) {
            this.atroposInstance.destroy();
            this.atroposInstance = undefined;
        }
    }

    public onCardHolderChange(value: string): void {
        const nextValue = String(value ?? '');
        this.formData.cardHolder = nextValue;

        const trimmedHolder = nextValue.trim();
        const currentFullName = String(this.formData.fullName ?? '').trim();

        if (!currentFullName || currentFullName === this.lastAutoFilledName) {
            this.formData.fullName = nextValue;
            this.lastAutoFilledName = trimmedHolder;
        }

        if (trimmedHolder && this.errorMessage() === this.translationService.translate('checkout.cardHolderRequired')) {
            this.errorMessage.set(null);
        }
    }

    public onStripeNumberChange(event: any): void {
        this.cardComplete.number = Boolean(event?.complete);
        if (event?.brand && event.brand !== 'unknown') {
            this.cardBrand.set(String(event.brand).toUpperCase());
        } else {
            this.cardBrand.set('STRIPE CARD');
        }

        if (event?.error?.message) {
            this.errorMessage.set(event.error.message);
        } else if (this.errorMessage()) {
            this.errorMessage.set(null);
        }
    }

    public onStripeExpiryChange(event: any): void {
        this.cardComplete.expiry = Boolean(event?.complete);

        const value = event?.value
        if (value && typeof value === 'object' && value.month != null && value.year != null) {
            const month = String(value.month).padStart(2, '0');
            const year = String(value.year).slice(-2);
            this.cardExpiryPreview.set(`${month}/${year}`);
            console.log(value + "string");
        }  else if (typeof value === 'string' && value.trim()) {
            this.cardExpiryPreview.set(value.trim());
            console.log(value + "string");
        } else if (!this.cardComplete.expiry) {
            this.cardExpiryPreview.set('MM/AA');
            console.log(event);
        }

        if (event?.error?.message) {
            this.errorMessage.set(event.error.message);
        } else if (this.errorMessage()) {
            this.errorMessage.set(null);
        }
    }

    public onStripeCvcChange(event: any): void {
        this.cardComplete.cvc = Boolean(event?.complete);
        if (event?.error?.message) {
            this.errorMessage.set(event.error.message);
        } else if (this.errorMessage()) {
            this.errorMessage.set(null);
        }
    }

    public get formattedCardPreview(): string {
        return `•••• •••• •••• ${this.cardLast4()}`;
    }

    private validateCommonFields(): string | null {
        if (this.cartService.cartItems().length === 0) {
            return 'Tu carrito esta vacio.';
        }

        if (!this.formData.fullName.trim() || !this.formData.address.trim() || !this.formData.city.trim()) {
            return 'Completa al menos el nombre, la direccion y la ciudad.';
        }

        if (this.formData.paymentMethod === 'card') {
            const holder = String(this.formData.cardHolder ?? '').trim();
            if (!holder) {
                return this.translationService.translate('checkout.cardHolderRequired');
            }

            if (!this.cardComplete.number) {
                return this.translationService.translate('checkout.cardNumberInvalid');
            }

            if (!this.cardComplete.expiry) {
                return this.translationService.translate('checkout.cardExpiryInvalid');
            }

            if (!this.cardComplete.cvc) {
                return this.translationService.translate('checkout.cvvInvalid');
            }
        }

        if (this.formData.paymentMethod === 'paypal') {
            const paypalEmail = String(this.formData.paypalEmail ?? '').trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(paypalEmail)) {
                return this.translationService.translate('login.emailInvalid');
            }
        }

        return null;
    }

    public onSubmitCheckout(): void {
        this.errorMessage.set(null);

        const validationError = this.validateCommonFields();
        if (validationError) {
            this.errorMessage.set(validationError);
            return;
        }

        this.submitting.set(true);

        if (this.formData.paymentMethod === 'card') {
            const cardElement = this.cardNumberElement?.element;
            if (!cardElement) {
                this.submitting.set(false);
                this.errorMessage.set('No se ha podido inicializar el campo de tarjeta.');
                this.toastService.showError(undefined, 'checkout.submitError');
                return;
            }

            const holderName = String(this.formData.cardHolder ?? '').trim();

            this.stripeService
                .createPaymentMethod({
                    type: 'card',
                    card: cardElement,
                    billing_details: {
                        name: holderName,
                        email: this.formData.email.trim() || undefined
                    }
                })
                .subscribe({
                    next: (result) => {
                        if (result.error || !result.paymentMethod) {
                            this.submitting.set(false);
                            this.errorMessage.set(
                                result.error?.message ||this.translationService.translate('checkout.cardNumberInvalid')
                            );
                            this.toastService.showError(undefined, 'toast.badRequest');
                            return;
                        }

                        const last4 = result.paymentMethod.card?.last4 || '••••';
                        const brand = (result.paymentMethod.card?.brand || this.cardBrand()).toUpperCase();
                        this.cardLast4.set(last4);
                        this.cardBrand.set(brand);

                        this.submitOrderToBackend({
                            brand,
                            last4,
                            holder: holderName,
                            stripePaymentMethodId: result.paymentMethod.id
                        });
                    },
                    error: (err) => {
                        this.submitting.set(false);
                        this.errorMessage.set('No se pudo completar el pedido');
                        this.toastService.showError(err, 'checkout.submitError');
                    }
                });
            return;
        }

        const paymentDetails =
            this.formData.paymentMethod === 'paypal'
                ? { paypalEmail: this.formData.paypalEmail.trim() }
                : { transferReference: this.formData.transferReference.trim() || 'DAYLA-TRANSFER' };

        this.submitOrderToBackend(paymentDetails);
    }

    private submitOrderToBackend(paymentDetails: Record<string, unknown>): void {
        this.orderService.checkout({
            customer: {
                fullName: this.formData.fullName.trim(),
                email: this.formData.email.trim(),
                phone: this.formData.phone.trim(),
                address: this.formData.address.trim(),
                city: this.formData.city.trim(),
                postalCode: this.formData.postalCode.trim()
            },
            paymentMethod: this.formData.paymentMethod,
            paymentDetails,
            notes: this.formData.notes.trim()
        } as any).subscribe({
            next: (res) => {
                this.submitting.set(false);
                this.completedOrder.set(res.order);
                this.cartService.clearCart?.();
                this.toastService.showSuccess(
                    'checkout.confirmedBadge',
                    this.translationService.translate('checkout.confirmedSubtitle'),
                    { labelKey: 'nav.orders', route: '/orders' }
                );
            },
            error: (err) => {
                this.submitting.set(false);
                this.errorMessage.set('No se puede completar el pedido.');
                this.toastService.showError(err, 'checkout.submitError');
            }
        });
    }

    public goToOrders(): void {
        this.router.navigate(['/orders']);
    }
}