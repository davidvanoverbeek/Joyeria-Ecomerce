import { Component, inject, OnInit, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { Subject, takeUntil } from "rxjs";
import { JewelsAdminService } from "../services/jewels-admin.service";
import { Jewel } from "../interfaces/jewel.interface";
import { TranslationService } from "@app/core/services/translation.service";
import { ToastService } from "@app/core/services/toast.service";

@Component({
    selector: 'app-admin-jewels',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './admin-jewel.component.html',
    styleUrl: './admin-jewel.component.scss'
})
export class AdminJewelComponent implements OnInit, OnDestroy {
    private jewelsService = inject(JewelsAdminService);
    private fb = inject(FormBuilder);
    private destroy$ = new Subject<void>();
    private toastService = inject(ToastService);
    public translationService = inject(TranslationService);

    currentJewelId: string | null = null;
    jewels = signal<Jewel[]>([]);
    isModalOpen = signal<boolean>(false);
    isEditing = signal<boolean>(false);
    selectedId = signal<string | null>(null);
    isLoading = signal<boolean>(false);
    categories = ['Anillos', 'Collares', 'Pendientes', 'Pulseras'];

    jewelForm: FormGroup = this.fb.group({
        name: ['', [Validators.required, Validators.minLength(3)]],
        description: ['', [Validators.required, Validators.minLength(10)]],
        price: [0, [Validators.required, Validators.min(0.01)]],
        imageUrl: ['', [Validators.required, Validators.pattern(/^(http|https):\/\/.+/)]],
        stock: [0, [Validators.required, Validators.min(0)]],
        category: ['Anillos', [Validators.required]]
    });

    ngOnInit(): void {
        this.loadJewels();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    loadJewels(): void {
        this.jewelsService.getJewels()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => {
                    this.jewels.set(data);
                },
                error: (err) => {
                    console.error('Error al cargar las joyas:', err);
                    this.toastService.showError(err, 'toast.genericError');
                }
            });
    }

    openCreateModal(): void {
        this.isEditing.set(false);
        this.currentJewelId = null;
        this.jewelForm.reset({
            name: '',
            description: '',
            price: 0,
            imageUrl: '',
            stock: 0,
            category: 'Anillos'
        });
        this.isModalOpen.set(true);
    }

    openEditModal(jewel: Jewel): void {
        this.isEditing.set(true);
        this.currentJewelId = jewel.id || jewel._id || null;
        this.jewelForm.patchValue(jewel);
        this.isModalOpen.set(true);
    }

    closeModal(): void {
        this.isModalOpen.set(false);
    }

    saveJewel(): void {
        if (this.jewelForm.invalid) {
            this.jewelForm.markAllAsTouched();
            return;
        }

        const jewelData = this.jewelForm.value;
        
        if (this.isEditing() && this.currentJewelId) {
            this.jewelsService.updateJewel(this.currentJewelId, jewelData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.closeModal();
                        this.loadJewels();
                        this.toastService.showSuccess(
                            'admin.jewelUpdatedTitle',
                            this.translationService.translate('admin.jewelUpdateMSg')
                        );
                    },
                    error: (err) => {
                        console.error('Error al actualizar la joya:', err);
                        this.toastService.showError(err, 'toast.genericError');
                    }
                });
        } else {
            this.jewelsService.createJewel(jewelData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.closeModal();
                        this.loadJewels();
                        this.toastService.showSuccess(
                            'admin.jewelCreatedTitle',
                            this.translationService.translate('admin.jewelCreatedMsg')
                        );
                    },
                    error: (err) => {
                        console.error('Error al crear la joya:', err);
                        this.toastService.showError(err, 'toast.genericError');
                    }
                });
        }
    }

    deleteJewel(id: string | undefined): void {
        if (!id || !confirm('¿Estas seguro de que deseas eliminar esta pieza de la coleccion?')) return;
        this.jewelsService.deleteJewel(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.loadJewels();
                    this.toastService.showSuccess(
                        'admin.jewelDeletedTitle',
                        this.translationService.translate('admin.jewelDeletedMsg')
                    );
                },
                error: (err) => {
                    console.error('Error al eliminar:', err);
                    this.toastService.showError(err, 'toast,genericError');
                }
            });
    }
}