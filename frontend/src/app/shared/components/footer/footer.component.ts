import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TranslationService } from "@app/core/services/translation.service";

@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './footer.Component.html',
    styleUrl: './footer.component.scss'
})
export class FooterComponent {
    public translationService = inject(TranslationService);
}