import { Injectable, signal, inject } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { TranslationService } from "./translation.service";

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastActionLink {
    labelKey: string;
    route: string;
}

export interface ToastPayload {
    visible: boolean;
    variant: ToastVariant;
    titleKey: string;
    message: string;
    action?: ToastActionLink;
}

@Injectable({
    providedIn: 'root'
})
export class ToastService {
    private translationService = inject(TranslationService);
    private hideTimeout: ReturnType<typeof setTimeout> | null = null;

    private _toast = signal<ToastPayload>({
        visible: false,
        variant: 'success',
        titleKey: '',
        message: ''
    });

    public readonly toast = this._toast.asReadonly();

    public showSuccess(titleKey: string, message: string, action?: ToastActionLink, durationMs = 4000): void {
        this.present({
            visible: true,
            variant: 'success',
            titleKey,
            message,
            action
        }, durationMs);
    }

    public showInfo(titleKey: string, message: string, action?: ToastActionLink, durationMs = 4000): void {
        this.present({
            visible: true,
            variant: 'info',
            titleKey,
            message,
            action
        }, durationMs);
    }

    public showError(err?: unknown, fallbackKey: 'toast.genericError', durationMS = 5000): void {
        let status: number | undefined;

        if (err instanceof HttpErrorResponse) {
            status = err.status;
        } else if (typeof err === 'object' && err !== null && 'status' in err) {
            status = Number((err as { status?: unknown }).status);
        }

        const safeMessage = this.resolveSafeErrorMessage(status, fallbackKey);

        this.present({
            visible: true,
            variant: 'error',
            titleKey: 'toast.errorTitle',
            message: safeMessage
        }, durationMS);
    }

    public hide(): void {
        if (this.hideTimeoutId) {
            clearTimeout(this.hideTimeoutId);
            this.hideTimeout = null;
        }
        this._toast.update((current) => ({ ...current, visible: false}));
    }

    private present(payload: ToastPayload, durationMS: number): void {
        if (this.hideTimeoutId) {
            clearTimeout(this.hideTimeoutId);
        }

        this._toast.set(payload);

        if (durationMS > 0) {
            this.hideTimeoutId = setTimeout(() => this.hide(), durationMS); 
        }
    }

    private resolveSafeErrorMessage(status: number | undefined, fallbackKey: string): string {
        if (status === 400) {
            return this.translationService.translate('toast.badRequest');
        }
        if (status === 401 || status === 403) {
            return this.translationService.translate('toast.unauthorized');
        }
        if (status === 404) {
            return this.translationService.translate('toast.notFound');
        }
        if (status !== undefined && status >= 400 && status < 500) {
            return this.translationService.translate('toast.clientError');
        }
        if (status !== undefined && status >= 500 && status < 600) {
            return this.translationService.translate('toast.serverError');
        }
        return this.translationService.translate(fallbackKey);
    }
}