import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Jewel } from '@app/core/models/jewel.model';
import { JewelryService } from '@app/core/services/jewelry.service';
import { CartToastService } from '@app/core/services/cart-toast.service';
import { TranslationService } from '@app/core/services/translation.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss'
})
export class CatalogComponent implements OnInit, OnDestroy {
  private jewerlyService = inject(JewelryService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();
  public translationService = inject(TranslationService);
  public cartToastService = inject(CartToastService);

  rawJewels = signal<Jewel[]>([]);
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('Todas');
  maxPrice = signal<number>(5000);

  categories = ['Anillos', 'Collares', 'Pendientes', 'Pulseras'];

  currentPage =  signal<number>(1);
  totalPages = signal<number>(1);
  pageSize = 12;
  isLoading = signal<boolean>(true);

  filteredJewels = computed(() => {
    let result = this.rawJewels();

    if (this.searchQuery().trim()) {
      const search = this.searchQuery().toLowerCase();
      result = result.filter(j => 
        j.name.toLowerCase().includes(search) || 
        j.description.toLowerCase().includes(search)
      );
    }

    const category = this.selectedCategory();
    if (category && category.toLowerCase() !== 'todas' && category.toLowerCase() !== 'todos') {
      result = result.filter(j => j.category.toLowerCase() === category.toLowerCase());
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
    this.isLoading.set(true);
    this.jewerlyService.getPaginated(this.currentPage(), this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          const items = response.data || response.entities || [];
          this.rawJewels.set(items);
          this.totalPages.set(Math.ceil((response.total || 0) / this.pageSize) || 1);

          if (items.length > 0) {
            const highestPrice = Math.max(...items.map((j: Jewel) => j.price));
            this.maxPrice.set(highestPrice);
          }
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Error cargando el catalogo de joyeria:', err);
          this.isLoading.set(false);
        }
      });
  }

  setCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('');

    if (this.rawJewels().length > 0) {
      const highestPrice = Math.max(...this.rawJewels().map((j: Jewel) => j.price));
      this.maxPrice.set(highestPrice);
    }
  }

  changePage(newPage: number): void {
    if (newPage >= 1 && newPage <= this.totalPages()) {
      this.currentPage.set(newPage);
      this.loadJewels();
    }
  }
}
