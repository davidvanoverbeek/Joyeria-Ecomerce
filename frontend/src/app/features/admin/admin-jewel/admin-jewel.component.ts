import { Component, computed, inject, OnInit, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { endWith, Subject, takeUntil } from "rxjs";
import { JewelsAdminService } from "../services/jewels-admin.service";
import { Jewel } from "../interfaces/jewel.interface";
import { TranslationService } from "@app/core/services/translation.service";
import { ToastService } from "@app/core/services/toast.service";

type ImageSourceMode = 'url' | 'file';

const ALLOWED_MIME_TYPE = new Set([
    'image/webp',
    'image/jpeg',
    'image/jpg',
    'image/pjpeg',
    'image/avif'
]);
const ALLOWED_EXTENSIONS = new Set(['.webp', '.jpeg', '.jpg', '.avif']);
const MAX_FILE_SIZE_MB = 5;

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

    imageSourceMode = signal<ImageSourceMode>('url');
    selectedFile = signal<File | null>(null);
    filePreviewUrl = signal<string | null>(null);
    imageError = signal<string | null>(null);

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

    private syncImageValidators(mode: ImageSourceMode): void {
        const imageUrlControl = this.jewelForm.get('imageUrl');
        if (!imageUrlControl) return;

        if (mode === 'url') {
            imageUrlControl.setValidators([Validators.required, Validators.pattern(/^(http|https):\/\/.+/)]);
        } else {
            imageUrlControl.clearValidators();
        }
        imageUrlControl.updateValueAndValidity();
    }

    setImageSourceMode(mode: ImageSourceMode): void {
        this.imageSourceMode.set(mode);
        this.imageError.set(null);
        this.syncImageValidators(mode);

        if (mode === 'url') {
            this.selectedFile.set(null);
            this.filePreviewUrl.set(null);
        } else {
            this.jewelForm.patchValue({ imageUrl: '' });
        }
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0] ?? null;

        this.imageError.set(null);
        this.selectedFile.set(null);
        this.filePreviewUrl.set(null);

        if (!file) {
            return;
        }

        const lowerName = file.name.toLowerCase();
        const hasValidExt = Array.from(ALLOWED_EXTENSIONS).some((ext) => lowerName.endsWith(ext));
        const mime = (file.type || '').toLowerCase();
        const hasValidMime = file.type ? ALLOWED_MIME_TYPE.has(file.type.toLowerCase()) : false;

        if (!hasValidExt || (mime && !hasValidMime)) {
            input.value = '';
            this.imageError.set(
                `Formato no permitido (${file.type || 'sin tipo MIME'}). Usa WEBP, JPEG, JPG o AVIF.`
            );
            return;
        }

        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            input.value = '';
            this.imageError.set(`El archivo no puede superar los ${MAX_FILE_SIZE_MB} MB.`);
            return;
        }

        this.selectedFile.set(file);

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                this.filePreviewUrl.set(reader.result);
            }
        };
        reader.readAsDataURL(file);
    }

    isFormValidSubmit(): boolean {
        if (this.jewelForm.invalid) {
            return false;
        }

        if (this.imageSourceMode() === 'file') {
            return Boolean(this.selectedFile()) && !this.imageError();
        }
        return true;
    }

    public activePreviewSrc = computed<string | null>(() => {
        if (this.imageSourceMode() === 'file') {
            return this.filePreviewUrl();
        }
        const url = this.jewelForm.get('imageUrl')?.value;
        return typeof url === 'string' && /^(http|https):\/\/.+/.test(url.trim())
            ? url.trim()
            : null;
    });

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
        this.selectedFile.set(null);
        this.filePreviewUrl.set(null);
        this.imageError.set(null);
        this.imageSourceMode.set('url');
        this.syncImageValidators('url');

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
        this.selectedFile.set(null);
        this.filePreviewUrl.set(null);
        this.imageError.set(null);
        this.imageSourceMode.set('url');
        this.syncImageValidators('url');

        this.jewelForm.patchValue(jewel);
        this.isModalOpen.set(true);
    }

    closeModal(): void {
        this.isModalOpen.set(false);
        this.imageError.set(null);
    }

    private readFileAsBase64(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === "string") {
                    resolve(reader.result);
                } else {
                    reject(new Error("No se pudo leer el archivo como base64."));
                }
            };
            reader.onerror = () => reject(reader.error || new Error('Error leyendo el archivo.'));
            reader.readAsDataURL(file);
        });
    }

    private async buildPayload(): Promise<Jewel | null> {
        const raw = this.jewelForm.value;
        const basePayload: Jewel = {
            ...raw,
            price: Number(raw.price ?? 0),
            stock: Number(raw.stock ?? 0)
        };

        if (this.imageSourceMode() === 'file') {
            const file = this.selectedFile();
            if (!file) {
                this.imageError.set('Selecciona una imagen en formato WEBP, JPEG, JPG o AVIF.');
                return null;
            }

            const base64DataUrl = this.filePreviewUrl() || await this.readFileAsBase64(file);
            if (!base64DataUrl.startsWith('data:image/')) {
                this.imageError.set('La imagen seleccionada no tiene un formato base64 válido.');
                return null;
            }

            return {
                ...basePayload,
                imageUrl: base64DataUrl
            };
        }
        return basePayload;
    }

    async saveJewel(): Promise<void> {
        if (this.jewelForm.invalid) {
            this.jewelForm.markAllAsTouched();
            return;
        }

        if (this.imageSourceMode() === 'file' && !this.selectedFile()) {
            this.imageError.set('Selecciona una imagen en formato WEBP, JPEG, JPG o AVIF.');
            return;
        }

        if (this.imageError()) {
            return;
        }

        const payload = await this.buildPayload();
        if (!payload) {
            return;
        }

        if (this.isEditing() && this.currentJewelId) {
            this.jewelsService.updateJewel(this.currentJewelId, payload as any)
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
            this.jewelsService.createJewel(payload as any)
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