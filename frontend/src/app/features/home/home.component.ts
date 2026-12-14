import { Component, inject, OnInit, OnDestroy, signal, ViewChild, ElementRef } from '@angular/core';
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
  @ViewChild('carouselBox') carouselBox?: ElementRef<HTMLElement>;
  private homeService = inject(HomeService);
  private destroy$ = new Subject<void>();
  public transaltionService = inject(TranslationService);

  homeData = signal<Record<string, unknown> | null>(null);
  currentSlide = signal<number>(0);

  ngOnInit(): void {
    this.homeService
      .getHomeContent()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.homeData.set(res);
        },
        error: (err) => {
          console.error('Error al cargar el contenido del Home:', err);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  scrollNext(): void {
    const el = this.carouselBox?.nativeElement;
    if (!el) return;

    el.scrollBy({ left: el.clientWidth, behavior: 'smooth' });
  }

  scrollPrev(): void {
    const el = this.carouselBox?.nativeElement;
    if (!el) return;

    el.scrollBy({ left: -el.clientWidth, behavior: 'smooth' });
  }

  getSlidePercent(): number {
    return window.innerWidth <= 768 ? 100 : 50;
  }
}
