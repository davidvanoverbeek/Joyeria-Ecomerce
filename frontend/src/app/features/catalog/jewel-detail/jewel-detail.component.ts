import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { JewerlyService } from "@app/core/services/jewerly.service";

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

    ngOnInit(): void {
        const jewelId = this.route.snapshot.paramMap.get('id');

        if (jewelId) {
            this.jewerlyService.getById(jewelId);
        }
    }
}