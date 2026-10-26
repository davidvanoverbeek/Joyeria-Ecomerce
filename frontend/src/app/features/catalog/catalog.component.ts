import { Component, inject, OnInit, OnDestroy, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JewerlyService } from '@app/core/services/jewerly.service';
import { JewerlyItem } from '@app/core/models/ecomerce.models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss'
})
export class CatalogComponent implements OnInit, OnDestroy {
  private jewerelyService = inject(JewerlyService);
  private destroy$ = new Subject<void>();

  jewels = signal<JewerlyItem[]>([]);
  currentPage =  signal<number>(1);
  totalPages = signal<number>(1);
  pageSize = 6;

  constructor() {
    effect(() => {
      this.loadJewels();
    })
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadJewels(): void {
    this.jewerelyService.getPaginated(this.currentPage(), this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.jewels.set(response.data || response);
          const totalItems = response.total || 0;
          this.totalPages.set(Math.ceil(totalItems / this.pageSize) || 1);
        },
        error: (err) => {
          console.error('Error cargando el catalogo de joyeria:', err);
        }
      });
  }

  changePage(newPage: number): void {
    if (newPage >= 1 && newPage <= this.totalPages()) {
      this.currentPage.set(newPage);
      this.loadJewels();
    }
  }
}
