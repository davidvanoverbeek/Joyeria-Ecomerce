import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HomeService } from '@app/core/services/home.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, OnDestroy {
  private homeService = inject(HomeService);
  private destroy$ = new Subject<void>();

  homeData = signal<({ slides: any[] } | null)>(null);
  currentSlide = signal<number>(0);
  private intervalId: any;

  ngOnInit(): void {
    this.homeService.getHomeContent()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const slides = Array.isArray(res) ? res : (res?.slides || []);
          this.homeData.set({ slides });

          if (slides.length > 0) {
            this.startAutoPlay();
          }
        },
        error: (err) => {
          console.error('Error al cargar el contenido del Home:', err);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete()
    if (this.intervalId) clearInterval(this.intervalId);
  }

  startAutoPlay(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => this.nextSlide(), 4500);
  }

  nextSlide(): void { 
    const slides = this.homeData()?.slides;
    if (!slides ||slides.length === 0) return;
    
    const maxIndex = Math.max(0, slides.length - 2);
    this.currentSlide.update(c => (c >= maxIndex ? 0 : c + 1));
  }

  prevSlide(): void {
    const slides = this.homeData()?.slides;
    if (!slides || slides.length === 0) return;

    const maxIndex = Math.max(0, slides.length -2);
    this.currentSlide.update(c => (c <= 0 ? maxIndex : c -1));
  }
}
