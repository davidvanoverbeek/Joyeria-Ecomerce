import { Injectable, signal, inject } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { TranslationService } from "./translation.service";

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastActionLink {
    labelKey: string;
    route: string;
}

export interface ToastItem {
    id: number;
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
    private nextId = 1;
    private timers = new Map<number,ReturnType<typeof setTimeout>>();

    private _toast = signal<ToastItem[]>([]);
    public readonly toast = this._toast.asReadonly();

    public showSuccess(titleKey: string, message: string, action?: ToastActionLink, durationMs = 4000): void {
        this.pushToast('success', titleKey, message, action, durationMs);
    }

    public showInfo(titleKey: string, message: string, action?: ToastActionLink, durationMs = 4000): void {
        this.pushToast('info', titleKey, message, action, durationMs);
    }

    public showError(err?: unknown, fallbackKey = 'toast.genericError', durationMS = 5000): void {
        let status: number | undefined;

        if (err instanceof HttpErrorResponse) {
            status = err.status;
        } else if (typeof err === 'object' && err !== null && 'status' in err) {
            status = Number((err as { status?: unknown }).status);
        }

        const safeMessage = this.resolveSafeErrorMessage(status, fallbackKey);
        this.pushToast('error', 'toast.genericError', safeMessage, undefined, durationMS);
    }

    public dismiss(id: number): void {
        const timer = this.timers.get(id);
        if (timer) {
            clearTimeout(timer);
            this.timers.delete(id);
        }

        this._toast.update(list => list.filter(t => t.id !== id));
    }

    private pushToast(
        variant: ToastVariant,
        titleKey: string,
        message: string,
        action: ToastActionLink | undefined,
        durationMS: number
    ): void {
        const id = this.nextId++;
        const item: ToastItem = { id, variant, titleKey, message, action };

        this._toast.update(list => [...list, item]);
    
        if (durationMS > 0) {
            const timer = setTimeout(() => this.dismiss(id), durationMS);
            this.timers.set(id, timer);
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