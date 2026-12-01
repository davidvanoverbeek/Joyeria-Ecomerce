import { CommonModule } from "@angular/common";
import { Component, inject } from "@angular/core";
import { RouterLink, RouterOutlet } from "@angular/router";
import { LoadingService } from "@app/core/services/loading.service";
import { ToastService } from "@app/core/services/toast.service";
import { TranslationService } from "@app/core/services/translation.service";
import { FooterComponent } from "../components/footer/footer.component";
import { HeaderComponent } from "../components/header/header.component";

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [
        CommonModule,
        RouterOutlet,
        RouterLink,
        HeaderComponent,
        FooterComponent
    ],
    templateUrl: './layout.component.html',
    styleUrl: './layout.component.scss'
})
export class LayoutComponent {
    public toastService = inject(ToastService);
    public loadingService = inject(LoadingService);
    public translationService = inject(TranslationService);
}