import { Component, OnInit, inject } from "@angular/core";
import { CommonModule, CurrencyPipe, DatePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { OrderService } from "@app/core/services/order.service";

@Component({
    selector: 'app-my-orders',
    standalone: true,
    imports: [CommonModule, RouterLink, CurrencyPipe, DatePipe],
    templateUrl: './my-orders.component.html',
    styleUrl: './my-orders.component.scss'
})
export class MyOrdersComponent implements OnInit {
    public orderService = inject(OrderService);

    ngOnInit(): void {
        this.orderService.loadMyOrders();
    }
}