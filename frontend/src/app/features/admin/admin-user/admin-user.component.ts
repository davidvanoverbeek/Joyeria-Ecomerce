import { Component, inject,OnInit, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { UserService } from "@app/core/services/user.service";
import { User } from "@app/core/models/user.model";
import { Subject, takeUntil } from "rxjs";
import { TranslationService } from "@app/core/services/translation.service";

@Component({
    selector: 'app-admin-users',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './admin-user.component.html',
    styleUrl: './admin-user.component.scss'
})
export class AdminUsersComponent implements OnInit, OnDestroy{
    private userService = inject(UserService);
    private destroy$ = new Subject<void>();
    public translationService = inject(TranslationService);

    users = signal<User[]>([]);

    ngOnInit(): void {
        this.loadUsers()
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    loadUsers(): void {
        this.userService.getUsers()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (data) => this.users.set(data),
                error: (err) => console.error('Error al cargar los usuarios:', err)
            });
    }

    toggleUserRole(user: any): void {
        const currentRole = (user.role || '').toUpperCase();
        const newRole: 'ADMIN' | 'USER' = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
        const userId = user.id || user._id;

        if (!userId) return;

        this.userService.updateUserRole(userId, newRole)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    const updatedList: User[] = this.users().map(u => {
                        const currentId = u.id || u._id;
                        return currentId === userId ? { ...u, role: newRole } : u;
                    });

                    this.users.set(updatedList);
                },
                error: (err) => {
                    console.error('Error al cambiar el rol del usuario:', err)
                }
            });
    }

    deleteUser(id: string): void {
        if (confirm('¿Estas seguro de que deseas eliminar este usuario?')) {
            this.userService.deleteUser(id)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => this.loadUsers(),
                    error: (err) => console.error('Error al eliminar el usuario:', err)
                });
        }
    }
}