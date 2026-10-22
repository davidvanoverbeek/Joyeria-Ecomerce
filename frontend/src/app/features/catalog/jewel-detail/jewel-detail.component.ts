import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { JewerlyService } from "@app/core/services/jewerly.service";
import { CartService } from "@app/core/services/cart.service";

@Component({
    selector: 'app-jewel-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './jewel-detail.component.html',
    styleUrl: './jewel-detail.component.scss'
})
export class JewelDetailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    protected jewerlyService = inject(JewerlyService);
    private cartService = inject(CartService);

    ngOnInit(): void {
        const jewelId = this.route.snapshot.paramMap.get('id');

        if (jewelId) {
            this.jewerlyService.getById(jewelId);
        }
    }

    onAddToCart(): void {
        const currentJewel = this.jewerlyService.selectedJewel();
        if (currentJewel) {
            this.cartService.addToCart(currentJewel);
        }
    }
}