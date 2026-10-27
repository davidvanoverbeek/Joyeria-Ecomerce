import { Component, inject, OnDestroy, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { JewerlyItem } from '@app/core/models/ecomerce.models';
import { JewerlyService } from '@app/core/services/jewerly.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss'
})
export class CatalogComponent implements OnInit, OnDestroy {
  private jewerelyService = inject(JewerlyService);
  private destroy$ = new Subject<void>();
  
  rawJewels = signal<JewerlyItem[]>([]);

  searchQuery = signal<string>('');
  selectedCategory = signal<string>('Todas');
  maxPrice = signal<number>(3000);

  category = ['Todas', 'Anillos', 'Collares', 'Pendientes', 'Pulseras'];

  currentPage =  signal<number>(1);
  totalPages = signal<number>(1);
  pageSize = 12;

  filteredJewels = computed(() => {
    let result = this.rawJewels();

    if (this.searchQuery().trim()) {
      const search = this.searchQuery().toLowerCase();
      result = result.filter(j => 
        j.name.toLowerCase().includes(search) || 
        j.description.toLowerCase().includes(search)
      );
    }

    if (this.selectedCategory() !== 'Todas') {
      result = result.filter(j => j.category === this.selectedCategory());
    }

    result = result.filter(j => j.price <= this.maxPrice());

    return result;
  });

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
          this.rawJewels.set(arrayDeJoyas);

          const totalItems = response.pagination?.total || response.total || 0;
          this.totalPages.set(Math.ceil(totalItems / this.pageSize) || 1);
        },
        error: (err) => {
          console.error('Error cargando el catalogo de joyeria:', err);
        }
      });
  }

  setCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  changePage(newPage: number): void {
    if (newPage >= 1 && newPage <= this.totalPages()) {
      this.currentPage.set(newPage);
      this.loadJewels();
    }
  }
}
