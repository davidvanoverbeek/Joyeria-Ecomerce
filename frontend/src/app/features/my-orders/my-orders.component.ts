import { Component, OnInit, inject, signal } from "@angular/core";
import { CommonModule, CurrencyPipe, DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { OrderService } from "@app/core/services/order.service";
import { TranslationService } from "@app/core/services/translation.service";
import { ToastService } from "@app/core/services/toast.service";

@Component({
    selector: 'app-my-orders',
    standalone: true,
    imports: [CommonModule, RouterLink, CurrencyPipe, DatePipe],
    templateUrl: './my-orders.component.html',
    styleUrl: './my-orders.component.scss'
})
export class MyOrdersComponent implements OnInit {
    public translationService = inject(TranslationService);
    public orderService = inject(OrderService);
    private toastService = inject(ToastService);
    public deletingOrderId = signal<string | number | null>(null);

    ngOnInit(): void {
        this.orderService.loadMyOrders();
    }

    public onDeleteOrder(orderId: string | number): void {
        if (this.deletingOrderId() === orderId) return;
        this.deletingOrderId.set(orderId);

        this.orderService.deleteOrder(orderId).subscribe({
            next: () => {
                this.deletingOrderId.set(null);
                this.toastService.showSuccess(
                    'orders.deletedTitle',
                    this.translationService.translate('orders.deletedMsg')
                );
            },
            error: (err) => {
                this.deletingOrderId.set(null);
                this.toastService.showError(err, 'toast.genericError');
            }
        });
    }
}
