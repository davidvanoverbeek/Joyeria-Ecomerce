import { CommonModule } from "@angular/common";
import { Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { CartService } from "@app/core/services/cart.service";
import { JewelryService } from "@app/core/services/jewelry.service";

@Component({
    selector: 'app-jewel-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './jewel-detail.component.html',
    styleUrl: './jewel-detail.component.scss'
})
export class JewelDetailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    protected jewelryService = inject(JewelryService);
    private cartService = inject(CartService);

    ngOnInit(): void {
        const jewelId = this.route.snapshot.paramMap.get('id');

        if (jewelId) {
            this.jewelryService.getById(jewelId);
        }
    }

    onAddToCart(): void {
        const currentJewel = this.jewelryService.selectedJewel();
        if (currentJewel) {
            this.cartService.addToCart(currentJewel);
        }
    }
}