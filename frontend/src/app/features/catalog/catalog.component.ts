import { Component, inject, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JewerlyService } from '@app/core/services/jewerly.service';
import { JewerlyItem } from '@app/core/models/ecomerce.models';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss'
})
export class CatalogComponent implements OnInit {
  private jewerelyService = inject(JewerlyService);
  jewels = signal<JewerlyItem[]>([]);
  currentPage =  signal<number>(1);
  totalPages = signal<number>(1);
  pageSize = 6;

  constructor() {
    effect(() => {
      this.loadJewels();
    })
  }

  ngOnInit(): void {
    
  }

  loadJewels(): void {
    this.jewerelyService.getPaginated(this.currentPage(), this.pageSize).subscribe({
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
