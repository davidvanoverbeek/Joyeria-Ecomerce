import { Component, inject, OnDestroy, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { JewerlyItem } from '@app/core/models/ecomerce.models';
import { JewerlyService } from '@app/core/services/jewerly.service';
import { Subject, takeUntil } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss'
})
export class CatalogComponent implements OnInit, OnDestroy {
  private jewerelyService = inject(JewerlyService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  rawJewels = signal<JewerlyItem[]>([]);
  searchQuery = signal<string>('');
  selectedCategory = signal<string>('Todas');
  maxPrice = signal<number>(3000);
  suggestions = signal<JewerlyItem[]>([]);

  category = ['Todas', 'Anillos', 'Collares', 'Pendientes', 'Pulseras'];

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

    if (this.selectedCategory() !== 'Todas') {
      result = result.filter(j => j.category === this.selectedCategory());
    }

    result = result.filter(j => j.price <= this.maxPrice());

    return result;
  });

  ngOnInit(): void {
    this.loadJewels();
    this.setupSearchDebounce();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupSearchDebounce(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(value => {
      const term = value.trim().toLowerCase();
      if (term.length >= 2) {
        const matches = this.rawJewels().filter(j =>
          j.name.toLowerCase().includes(term) ||
          j.category.toLowerCase().includes(term)
        );
        this.suggestions.set(matches.slice(0, 5));
      } else {
        this.suggestions.set([]);
      }
    });
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
    this.searchSubject.next(value);
  }

  selectedSuggestion(jewel: JewerlyItem): void {
    this.suggestions.set([]);
    this.searchQuery.set('');
    this.router.navigate(['/catalog', jewel.id]);
  }

  closeSuggestions(): void {
    setTimeout(() => this.suggestions.set([]), 200);
  }

  loadJewels(): void {
    this.isLoading.set(true);
    this.jewerelyService.getPaginated(this.currentPage(), this.pageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.rawJewels.set(response.data || response.entities || []);
          this.totalPages.set(Math.ceil((response.total || 0) / this.pageSize) || 1);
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

  changePage(newPage: number): void {
    if (newPage >= 1 && newPage <= this.totalPages()) {
      this.currentPage.set(newPage);
      this.loadJewels();
    }
  }
}
