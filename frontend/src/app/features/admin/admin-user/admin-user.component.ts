import { Component, inject, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { Subject, takeUntil } from "rxjs";
import { AuthService } from "@app/core/services/auth.service";

@Component({
    selector: 'app-admin-users',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './admin-users.component.html',
    styleUrl: './admin-users.component.scss'
})
export class AdminUsersComponent implements OnDestroy{
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private destroy$ = new Subject<void>();

    userForm: FormGroup = this.fb.group({
        name: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        role: ['user', Validators.required],
        password: ['TempPassword123!', [Validators.required, Validators.minLength(6)]]
    });

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onSubmit(): void {
        if (this.userForm.invalid) {
            this.userForm.markAllAsTouched();
            return;
        }

        this.authService.createUserByAdmin(this.userForm.value)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    alert('Usuario registrado con éxito.');
                    this.userForm.reset({ role: 'user' });
                },
                error: (err) => console.error('Error al registrar usuario:', err)
            });
    }
}