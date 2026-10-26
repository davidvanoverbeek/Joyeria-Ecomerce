import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JewerlyItem } from '@app/core/models/ecomerce.models';
import { JewerlyService } from '@app/core/services/jewerly.service';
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

  ngOnInit(): void {
    this.loadJewels();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadJewels(): void {
    this.jewerelyService.getPaginated(this.currentPage(), this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          console.log('Datos puros del servidor recibidos con éxito: ', response);
          const arrayDeJoyas = response.entities || response.data || response;
          this.jewels.set(arrayDeJoyas);

          const totalItems = response.pagination?.total || response.total || 0;
          this.totalPages.set(Math.ceil(totalItems / this.pageSize) || 1);
          console.log('Signal de joyas actualizado con: ', this.jewels());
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
