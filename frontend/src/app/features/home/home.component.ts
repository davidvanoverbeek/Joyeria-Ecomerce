import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HomeService } from '@app/core/services/home.service';
import { TranslationService } from '@app/core/services/translation.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, OnDestroy {
  private homeService = inject(HomeService);
  private destroy$ = new Subject<void>();
  public transaltionService = inject(TranslationService);

  homeData = signal<any>(null);
  currentSlide = signal<number>(0);

  ngOnInit(): void {
    this.homeService.getHomeContent()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.homeData.set(res);
        },
        error: (err) => {
          console.error('Error al cargar el contenido del Home:', err);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete()
  }

  nextSlide(): void { 
    const slides = this.homeData()?.slides;
    if (!slides ||slides.length === 0) return;
    
    const maxIndex = Math.max(0, slides.length - 1);
    this.currentSlide.update(c => (c >= maxIndex ? 0 : c + 1));
  }

  prevSlide(): void {
    const slides = this.homeData()?.slides;
    if (!slides || slides.length === 0) return;

    const maxIndex = Math.max(0, slides.length -1);
    this.currentSlide.update(c => (c <= 0 ? maxIndex : c - 1));
  }
}
