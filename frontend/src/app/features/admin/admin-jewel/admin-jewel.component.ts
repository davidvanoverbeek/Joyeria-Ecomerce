import { Component, inject, OnInit, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { Subject, takeUntil } from "rxjs";
import { JewelsAdminService } from "../services/jewels-admin.service";
import { Jewel } from "../interfaces/jewel.interface";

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

    jewels = signal<Jewel[]>([]);
    isModalOpen = signal<boolean>(false);
    isEditing = signal<boolean>(false);
    selectedId = signal<string | null>(null);
    isLoading = signal<boolean>(false);
    categories = ['Anillos', 'Collares', 'Pendientes', 'Pulseras'];

    jewelForm: FormGroup = this.fb.group({
        name: ['', [Validators.required, Validators.minLength(3)]],
        description: ['', [Validators.required, Validators.minLength(10)]],
        price: ['', [Validators.required, Validators.min(1)]],
        imageUrl: ['', [Validators.required, Validators.pattern(/^(http|https):\/\/.+/)]],
        stock: [1, [Validators.required, Validators.min(0)]],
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
        this.isLoading.set(true);
        this.jewelsService.getJewels()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => {
                    this.jewels.set(data);
                    this.isLoading.set(false);
                },
                error: (err) => {
                    console.error('Error al cargar joyas:', err);
                    this.isLoading.set(false);
                }
            });
    }

    openCreateModal(): void {
        this.isEditing.set(false);
        this.selectedId.set(null);
        this.jewelForm.reset({
            name: '',
            description: '',
            price: 0,
            imageUrl: '',
            stock: 1,
            category: 'Anillos'
        });
        this.isModalOpen.set(true);
    }

    openEditModal(jewel: Jewel): void {
        const jewelId = jewel.id || (jewel as any)._id;
        if (!jewelId) return;
        this.isEditing.set(true);
        this.selectedId.set(jewelId);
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

        const data = this.jewelForm.value;
        
        if (this.isEditing() && this.selectedId()) {
            this.jewelsService.updateJewel(this.selectedId()!, data)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.loadJewels();
                        this.closeModal();
                    },
                    error: (err) => console.error('Error al actualizar:', err)
                });
        } else {
            this.jewelsService.createJewel(data)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.loadJewels();
                        this.closeModal();
                    },
                    error: (err) => console.error('Error al crear:', err)
                });
        }
    }

    deleteJewel(id: string | undefined): void {
        if (!id || !confirm('¿Estas seguro de que deseas eliminar esta pieza de la coleccion?')) return;
        this.jewelsService.deleteJewel(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.loadJewels(),
                error: (err) => console.error('Error al eliminar:', err)
            });
        
    }
}