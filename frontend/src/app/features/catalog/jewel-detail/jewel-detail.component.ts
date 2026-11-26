import { CommonModule } from "@angular/common";
import { Component, inject, OnDestroy, OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { CartToastService } from "@app/core/services/cart-toast.service";
import { CartService } from "@app/core/services/cart.service";
import { JewelryService } from "@app/core/services/jewelry.service";
import { TranslationService } from "@app/core/services/translation.service";
import { Subject, takeUntil } from "rxjs";

@Component({
    selector: 'app-jewel-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './jewel-detail.component.html',
    styleUrl: './jewel-detail.component.scss'
})
export class JewelDetailComponent implements OnInit, OnDestroy {
    private route = inject(ActivatedRoute);
    protected jewelryService = inject(JewelryService);
    private cartService = inject(CartService);
    private destroy$ = new Subject<void>();
    public translationService = inject(TranslationService);
    public cartToastService = inject(CartToastService);

    ngOnInit(): void {
        this.route.paramMap
            .pipe(takeUntil(this.destroy$))
            .subscribe(params => {
                const jewelId = params.get('id');
                if (jewelId) {
                    this.jewelryService.getById(jewelId);
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onAddToCart(): void {
        const currentJewel = this.jewelryService.selectedJewel();
        if (currentJewel) {
            this.cartService.addToCart(currentJewel, 1);
        }
    }
}